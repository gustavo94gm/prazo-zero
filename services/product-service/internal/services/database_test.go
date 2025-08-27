package services

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	"product-service/internal/config"
	"product-service/pkg/types"
)

func TestDatabaseService(t *testing.T) {
	mockServer := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.Header.Get("X-API-Key") != "test-api-key" {
			w.WriteHeader(http.StatusUnauthorized)
			return
		}

		switch r.URL.Path {
		case "/health":
			w.WriteHeader(http.StatusOK)
			json.NewEncoder(w).Encode(map[string]string{"status": "healthy"})

		case "/query":
			var req types.QueryRequest
			if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
				w.WriteHeader(http.StatusBadRequest)
				return
			}

			response := types.QueryResponse{
				Rows: []map[string]interface{}{
					{
						"id":          float64(1),
						"name":        "Test Product",
						"ean":         "1234567890123",
						"brand":       "Test Brand",
						"category":    "Test Category",
						"description": "Test Description",
						"price":       float64(999),
						"user_id":     "test-user",
						"created_at":  "2023-01-01T00:00:00Z",
						"updated_at":  "2023-01-01T00:00:00Z",
					},
				},
				Columns: []string{"id", "name", "ean", "brand", "category", "description", "price", "user_id", "created_at", "updated_at"},
			}
			json.NewEncoder(w).Encode(response)

		case "/exec":
			var req types.ExecuteRequest
			if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
				w.WriteHeader(http.StatusBadRequest)
				return
			}

			response := types.ExecuteResponse{
				RowsAffected: 1,
			}
			json.NewEncoder(w).Encode(response)

		case "/transaction":
			var req types.TransactionRequest
			if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
				w.WriteHeader(http.StatusBadRequest)
				return
			}

			results := make([]types.TransactionStatementResult, len(req.Statements))
			for i := range req.Statements {
				results[i] = types.TransactionStatementResult{
					RowsAffected: 1,
				}
			}

			response := types.TransactionResponse{
				Results: results,
			}
			json.NewEncoder(w).Encode(response)

		default:
			w.WriteHeader(http.StatusNotFound)
		}
	}))
	defer mockServer.Close()

	cfg := &config.Config{
		DatabaseServiceURL: mockServer.URL,
		APIKey:             "test-api-key",
		RequestTimeout:     5 * time.Second,
	}

	dbService := NewDatabaseService(cfg)

	t.Run("HealthCheck", func(t *testing.T) {
		ctx, cancel := context.WithTimeout(context.Background(), 2*time.Second)
		defer cancel()

		err := dbService.HealthCheck(ctx)
		if err != nil {
			t.Errorf("HealthCheck failed: %v", err)
		}
	})

	t.Run("Query", func(t *testing.T) {
		ctx, cancel := context.WithTimeout(context.Background(), 2*time.Second)
		defer cancel()

		sql := "SELECT * FROM products WHERE user_id = $1"
		args := []interface{}{"test-user"}

		response, err := dbService.Query(ctx, sql, args)
		if err != nil {
			t.Errorf("Query failed: %v", err)
			return
		}

		if len(response.Rows) != 1 {
			t.Errorf("Expected 1 row, got %d", len(response.Rows))
			return
		}

		if response.Rows[0]["name"] != "Test Product" {
			t.Errorf("Expected product name 'Test Product', got %v", response.Rows[0]["name"])
		}
	})

	t.Run("Execute", func(t *testing.T) {
		ctx, cancel := context.WithTimeout(context.Background(), 2*time.Second)
		defer cancel()

		sql := "INSERT INTO products (name, ean, user_id) VALUES ($1, $2, $3)"
		args := []interface{}{"New Product", "9876543210987", "test-user"}

		response, err := dbService.Execute(ctx, sql, args)
		if err != nil {
			t.Errorf("Execute failed: %v", err)
			return
		}

		if response.RowsAffected != 1 {
			t.Errorf("Expected 1 row affected, got %d", response.RowsAffected)
		}
	})

	t.Run("Transaction", func(t *testing.T) {
		ctx, cancel := context.WithTimeout(context.Background(), 2*time.Second)
		defer cancel()

		statements := []types.TransactionStatement{
			{
				SQL:  "INSERT INTO products (name, ean, user_id) VALUES ($1, $2, $3)",
				Args: []interface{}{"Product 1", "1111111111111", "test-user"},
			},
			{
				SQL:  "INSERT INTO products (name, ean, user_id) VALUES ($1, $2, $3)",
				Args: []interface{}{"Product 2", "2222222222222", "test-user"},
			},
		}

		response, err := dbService.Transaction(ctx, statements)
		if err != nil {
			t.Errorf("Transaction failed: %v", err)
			return
		}

		if len(response.Results) != 2 {
			t.Errorf("Expected 2 results, got %d", len(response.Results))
		}
	})
}

func TestDatabaseServiceErrors(t *testing.T) {
	mockServer := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		switch r.URL.Path {
		case "/health":
			w.WriteHeader(http.StatusServiceUnavailable)
		case "/query":
			response := types.QueryResponse{
				Error: "SQL syntax error",
			}
			json.NewEncoder(w).Encode(response)
		case "/exec":
			response := types.ExecuteResponse{
				Error: "Constraint violation",
			}
			json.NewEncoder(w).Encode(response)
		default:
			w.WriteHeader(http.StatusInternalServerError)
		}
	}))
	defer mockServer.Close()

	cfg := &config.Config{
		DatabaseServiceURL: mockServer.URL,
		APIKey:             "test-api-key",
		RequestTimeout:     5 * time.Second,
	}

	dbService := NewDatabaseService(cfg)

	t.Run("HealthCheckError", func(t *testing.T) {
		ctx, cancel := context.WithTimeout(context.Background(), 2*time.Second)
		defer cancel()

		err := dbService.HealthCheck(ctx)
		if err == nil {
			t.Error("Expected health check to fail, but it succeeded")
		}
	})

	t.Run("QueryError", func(t *testing.T) {
		ctx, cancel := context.WithTimeout(context.Background(), 2*time.Second)
		defer cancel()

		_, err := dbService.Query(ctx, "INVALID SQL", nil)
		if err == nil {
			t.Error("Expected query to fail, but it succeeded")
		}

		if !strings.Contains(err.Error(), "SQL syntax error") {
			t.Errorf("Expected error to contain 'SQL syntax error', got: %v", err)
		}
	})

	t.Run("ExecuteError", func(t *testing.T) {
		ctx, cancel := context.WithTimeout(context.Background(), 2*time.Second)
		defer cancel()

		_, err := dbService.Execute(ctx, "INSERT INTO products...", nil)
		if err == nil {
			t.Error("Expected execute to fail, but it succeeded")
		}

		if !strings.Contains(err.Error(), "Constraint violation") {
			t.Errorf("Expected error to contain 'Constraint violation', got: %v", err)
		}
	})
}

func TestConnectionPooling(t *testing.T) {
	connectionCount := 0
	mockServer := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		connectionCount++
		
		switch r.URL.Path {
		case "/health":
			w.WriteHeader(http.StatusOK)
			json.NewEncoder(w).Encode(map[string]string{"status": "healthy"})
		default:
			w.WriteHeader(http.StatusOK)
		}
	}))
	defer mockServer.Close()

	cfg := &config.Config{
		DatabaseServiceURL: mockServer.URL,
		APIKey:             "test-api-key",
		RequestTimeout:     5 * time.Second,
	}

	dbService := NewDatabaseService(cfg)

	ctx := context.Background()
	
	for i := 0; i < 10; i++ {
		go func() {
			dbService.HealthCheck(ctx)
		}()
	}

	time.Sleep(100 * time.Millisecond)

	t.Logf("Connection count: %d", connectionCount)
}
