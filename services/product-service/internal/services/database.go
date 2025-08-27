package services

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"time"

	"product-service/internal/config"
	"product-service/pkg/types"

	"go.opentelemetry.io/otel"
	"go.opentelemetry.io/otel/attribute"
	"go.opentelemetry.io/otel/trace"
)

type DatabaseService struct {
	baseURL    string
	apiKey     string
	timeout    time.Duration
	httpClient *http.Client
	tracer     trace.Tracer
}

func NewDatabaseService(cfg *config.Config) *DatabaseService {
	transport := &http.Transport{
		MaxIdleConns:        50,
		MaxIdleConnsPerHost: 10,
		IdleConnTimeout:     90 * time.Second,
		DisableCompression:  false,
	}

	httpClient := &http.Client{
		Timeout:   cfg.RequestTimeout,
		Transport: transport,
	}

	return &DatabaseService{
		baseURL:    cfg.DatabaseServiceURL,
		apiKey:     cfg.APIKey,
		timeout:    cfg.RequestTimeout,
		httpClient: httpClient,
		tracer:     otel.Tracer("product-service/database-client"),
	}
}

func (ds *DatabaseService) Query(ctx context.Context, sql string, args []interface{}) (*types.QueryResponse, error) {
	ctx, span := ds.tracer.Start(ctx, "database_service.query",
		trace.WithAttributes(
			attribute.String("db.operation", "SELECT"),
			attribute.String("db.statement", sql),
		),
	)
	defer span.End()

	reqBody := types.QueryRequest{
		SQL:  sql,
		Args: args,
	}

	var response types.QueryResponse
	if err := ds.makeRequest(ctx, "POST", "/query", reqBody, &response); err != nil {
		span.RecordError(err)
		return nil, err
	}

	if response.Error != "" {
		err := fmt.Errorf("database query error: %s", response.Error)
		span.RecordError(err)
		return nil, err
	}

	span.SetAttributes(attribute.Int("db.rows_affected", len(response.Rows)))
	return &response, nil
}

func (ds *DatabaseService) Execute(ctx context.Context, sql string, args []interface{}) (*types.ExecuteResponse, error) {
	ctx, span := ds.tracer.Start(ctx, "database_service.execute",
		trace.WithAttributes(
			attribute.String("db.operation", "EXECUTE"),
			attribute.String("db.statement", sql),
		),
	)
	defer span.End()

	reqBody := types.ExecuteRequest{
		SQL:  sql,
		Args: args,
	}

	var response types.ExecuteResponse
	if err := ds.makeRequest(ctx, "POST", "/exec", reqBody, &response); err != nil {
		span.RecordError(err)
		return nil, err
	}

	if response.Error != "" {
		err := fmt.Errorf("database execute error: %s", response.Error)
		span.RecordError(err)
		return nil, err
	}

	span.SetAttributes(attribute.Int64("db.rows_affected", response.RowsAffected))
	return &response, nil
}

func (ds *DatabaseService) Transaction(ctx context.Context, statements []types.TransactionStatement) (*types.TransactionResponse, error) {
	ctx, span := ds.tracer.Start(ctx, "database_service.transaction",
		trace.WithAttributes(
			attribute.String("db.operation", "TRANSACTION"),
			attribute.Int("db.statements_count", len(statements)),
		),
	)
	defer span.End()

	reqBody := types.TransactionRequest{
		Statements: statements,
	}

	var response types.TransactionResponse
	if err := ds.makeRequest(ctx, "POST", "/transaction", reqBody, &response); err != nil {
		span.RecordError(err)
		return nil, err
	}

	if response.Error != "" {
		err := fmt.Errorf("database transaction error: %s", response.Error)
		span.RecordError(err)
		return nil, err
	}

	return &response, nil
}

func (ds *DatabaseService) HealthCheck(ctx context.Context) error {
	ctx, span := ds.tracer.Start(ctx, "database_service.health_check")
	defer span.End()

	req, err := http.NewRequestWithContext(ctx, "GET", ds.baseURL+"/health", nil)
	if err != nil {
		span.RecordError(err)
		return err
	}

	req.Header.Set("Authorization", "Bearer "+ds.apiKey)

	resp, err := ds.httpClient.Do(req)
	if err != nil {
		span.RecordError(err)
		return err
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		err := fmt.Errorf("database service health check failed: status %d", resp.StatusCode)
		span.RecordError(err)
		return err
	}

	return nil
}

func (ds *DatabaseService) makeRequest(ctx context.Context, method, endpoint string, body, response interface{}) error {
	var reqBody []byte
	var err error

	if body != nil {
		reqBody, err = json.Marshal(body)
		if err != nil {
			return fmt.Errorf("failed to marshal request body: %w", err)
		}
	}

	req, err := http.NewRequestWithContext(ctx, method, ds.baseURL+endpoint, bytes.NewBuffer(reqBody))
	if err != nil {
		return fmt.Errorf("failed to create request: %w", err)
	}

	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("Authorization", "Bearer "+ds.apiKey)

	resp, err := ds.httpClient.Do(req)
	if err != nil {
		return fmt.Errorf("failed to execute request: %w", err)
	}
	defer resp.Body.Close()

	if resp.StatusCode < 200 || resp.StatusCode >= 300 {
		return fmt.Errorf("database service returned error: status %d", resp.StatusCode)
	}

	if response != nil {
		if err := json.NewDecoder(resp.Body).Decode(response); err != nil {
			return fmt.Errorf("failed to decode response: %w", err)
		}
	}

	return nil
}
