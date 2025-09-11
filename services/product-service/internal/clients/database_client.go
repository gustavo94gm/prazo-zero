package clients

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"time"

	"product-service/internal/config"
	"product-service/pkg/types"
)

type DatabaseClient struct {
	baseURL    string
	apiKey     string
	httpClient *http.Client
}

func NewDatabaseClient(cfg *config.Config) *DatabaseClient {
	return &DatabaseClient{
		baseURL: cfg.DatabaseServiceURL,
		apiKey:  cfg.APIKey,
		httpClient: &http.Client{
			Timeout: cfg.RequestTimeout,
		},
	}
}

func (c *DatabaseClient) Query(ctx context.Context, sql string, args ...interface{}) (*types.QueryResponse, error) {
	request := types.QueryRequest{
		SQL:  sql,
		Args: args,
	}

	return c.executeQuery(ctx, request)
}

func (c *DatabaseClient) QueryWithRetry(ctx context.Context, sql string, args ...interface{}) (*types.QueryResponse, error) {
	const maxRetries = 3
	const baseDelay = time.Millisecond * 100

	var lastErr error
	
	for attempt := 0; attempt < maxRetries; attempt++ {
		if attempt > 0 {
			delay := baseDelay * time.Duration(1<<uint(attempt-1))
			select {
			case <-ctx.Done():
				return nil, ctx.Err()
			case <-time.After(delay):
			}
		}

		response, err := c.Query(ctx, sql, args...)
		if err == nil && response.Error == "" {
			return response, nil
		}

		lastErr = err
		if err == nil && response.Error != "" {
			lastErr = fmt.Errorf("database error: %s", response.Error)
		}

		if !c.shouldRetry(err, response) {
			break
		}
	}

	return nil, fmt.Errorf("query failed after %d attempts: %v", maxRetries, lastErr)
}

func (c *DatabaseClient) executeQuery(ctx context.Context, request types.QueryRequest) (*types.QueryResponse, error) {
	requestBody, err := json.Marshal(request)
	if err != nil {
		return nil, fmt.Errorf("failed to marshal request: %v", err)
	}

	url := fmt.Sprintf("%s/query", c.baseURL)
	httpReq, err := http.NewRequestWithContext(ctx, "POST", url, bytes.NewReader(requestBody))
	if err != nil {
		return nil, fmt.Errorf("failed to create HTTP request: %v", err)
	}

	httpReq.Header.Set("Content-Type", "application/json")
	httpReq.Header.Set("Authorization", "Bearer "+c.apiKey)

	resp, err := c.httpClient.Do(httpReq)
	if err != nil {
		return nil, fmt.Errorf("HTTP request failed: %v", err)
	}
	defer resp.Body.Close()

	body, err := io.ReadAll(resp.Body)
	if err != nil {
		return nil, fmt.Errorf("failed to read response body: %v", err)
	}

	if resp.StatusCode != http.StatusOK {
		return nil, fmt.Errorf("database service returned status %d: %s", resp.StatusCode, string(body))
	}

	var response types.QueryResponse
	if err := json.Unmarshal(body, &response); err != nil {
		return nil, fmt.Errorf("failed to unmarshal response: %v", err)
	}

	return &response, nil
}

func (c *DatabaseClient) shouldRetry(err error, response *types.QueryResponse) bool {
	if err != nil {
		if err == context.Canceled || err == context.DeadlineExceeded {
			return false
		}
	}

	if response != nil && response.Error != "" {
		errorLower := response.Error
		nonRetryableErrors := []string{
			"syntax error",
			"relation does not exist",
			"column does not exist",
			"duplicate key value",
			"foreign key constraint",
			"check constraint",
			"not null constraint",
		}
		
		for _, nonRetryable := range nonRetryableErrors {
			if contains(errorLower, nonRetryable) {
				return false
			}
		}
	}

	return true
}

func (c *DatabaseClient) HealthCheck(ctx context.Context) error {
	url := fmt.Sprintf("%s/health", c.baseURL)
	
	req, err := http.NewRequestWithContext(ctx, "GET", url, nil)
	if err != nil {
		return fmt.Errorf("failed to create health check request: %v", err)
	}

	req.Header.Set("Authorization", c.apiKey)

	resp, err := c.httpClient.Do(req)
	if err != nil {
		return fmt.Errorf("health check request failed: %v", err)
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		body, _ := io.ReadAll(resp.Body)
		return fmt.Errorf("database service unhealthy (status %d): %s", resp.StatusCode, string(body))
	}

	return nil
}

func (c *DatabaseClient) QuerySingle(ctx context.Context, sql string, args ...interface{}) (map[string]interface{}, error) {
	response, err := c.QueryWithRetry(ctx, sql, args...)
	if err != nil {
		return nil, err
	}

	if response.Error != "" {
		return nil, fmt.Errorf("query error: %s", response.Error)
	}

	if len(response.Rows) == 0 {
		return nil, fmt.Errorf("no rows found")
	}

	if len(response.Rows) > 1 {
		return nil, fmt.Errorf("expected single row, got %d rows", len(response.Rows))
	}

	return response.Rows[0], nil
}

func (c *DatabaseClient) QueryOptional(ctx context.Context, sql string, args ...interface{}) (map[string]interface{}, error) {
	response, err := c.QueryWithRetry(ctx, sql, args...)
	if err != nil {
		return nil, err
	}

	if response.Error != "" {
		return nil, fmt.Errorf("query error: %s", response.Error)
	}

	if len(response.Rows) == 0 {
		return nil, nil
	}

	if len(response.Rows) > 1 {
		return nil, fmt.Errorf("expected single row or none, got %d rows", len(response.Rows))
	}

	return response.Rows[0], nil
}

func (c *DatabaseClient) Execute(ctx context.Context, sql string, args ...interface{}) error {
	response, err := c.QueryWithRetry(ctx, sql, args...)
	if err != nil {
		return err
	}

	if response.Error != "" {
		return fmt.Errorf("execute error: %s", response.Error)
	}

	return nil
}

func contains(s, substr string) bool {
	return len(s) >= len(substr) && (s == substr || (len(s) > len(substr) && (s[:len(substr)] == substr || s[len(s)-len(substr):] == substr || indexSubstr(s, substr) >= 0)))
}

func indexSubstr(s, substr string) int {
	for i := 0; i <= len(s)-len(substr); i++ {
		if s[i:i+len(substr)] == substr {
			return i
		}
	}
	return -1
}

func (c *DatabaseClient) IsHealthy(ctx context.Context) bool {
	healthURL := c.baseURL + "/health"
	
	req, err := http.NewRequestWithContext(ctx, "GET", healthURL, nil)
	if err != nil {
		return false
	}
	
	resp, err := c.httpClient.Do(req)
	if err != nil {
		return false
	}
	defer resp.Body.Close()
	
	return resp.StatusCode == http.StatusOK
}