package main

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"os"
	"testing"
	"time"

	"database-service/internal/config"
	"database-service/internal/handlers"
	"database-service/internal/services"
	"database-service/pkg/types"
)

// getEnvOrDefault returns the environment variable value or a default value
func getEnvOrDefault(key, defaultValue string) string {
	if value := os.Getenv(key); value != "" {
		return value
	}
	return defaultValue
}

func TestDatabaseService(t *testing.T) {
	// This is an integration test that requires a running database
	// Skip if TEST_INTEGRATION is not set
	if os.Getenv("TEST_INTEGRATION") == "" {
		t.Skip("Skipping integration test - set TEST_INTEGRATION=1 to run")
	}

	// Load test configuration
	cfg := &config.Config{
		Host: "localhost",
		Port: "3003", // Use different port for testing
		Env:  "test",
		DB: config.DBConfig{
			MinConns:        1,
			MaxConns:        5,
			MaxConnLifetime: time.Hour,
			MaxConnIdleTime: time.Minute * 30,
			HealthCheck:     time.Second * 5,
		},
		DatabaseURL: fmt.Sprintf("postgres://%s:%s@%s:%s/%s?sslmode=disable",
			getEnvOrDefault("TEST_DB_USER", "postgres"),
			getEnvOrDefault("TEST_DB_PASSWORD", "postgres"),
			getEnvOrDefault("TEST_DB_HOST", "localhost"),
			getEnvOrDefault("TEST_DB_PORT", "5432"),
			getEnvOrDefault("TEST_DB_NAME", "test_db")),
		RedisURL:  "", // Disable Redis for test
		CacheTTL:  time.Minute * 5,
		CacheSize: 100,
		APIKey:    "test-api-key",
	}

	// Create services
	dbService, err := services.NewDatabaseService(cfg)
	if err != nil {
		t.Fatalf("Failed to create database service: %v", err)
	}
	defer dbService.Close()

	redisService, err := services.NewRedisService(cfg)
	if err != nil {
		t.Fatalf("Failed to create redis service: %v", err)
	}
	defer redisService.Close()

	// Create server
	server := handlers.NewServer(cfg, dbService, redisService)

	// Start server in background
	go func() {
		if err := server.Start(); err != nil && err != http.ErrServerClosed {
			t.Errorf("Server error: %v", err)
		}
	}()

	// Wait for server to start
	time.Sleep(time.Second)

	// Test health check
	t.Run("HealthCheck", func(t *testing.T) {
		resp, err := http.Get("http://localhost:3003/health")
		if err != nil {
			t.Fatalf("Health check failed: %v", err)
		}
		defer resp.Body.Close()

		if resp.StatusCode != http.StatusOK {
			t.Errorf("Expected status 200, got %d", resp.StatusCode)
		}

		var health types.HealthResponse
		if err := json.NewDecoder(resp.Body).Decode(&health); err != nil {
			t.Fatalf("Failed to decode health response: %v", err)
		}

		if health.Status != "healthy" {
			t.Errorf("Expected status 'healthy', got '%s'", health.Status)
		}
	})

	// Test root endpoint
	t.Run("Root", func(t *testing.T) {
		resp, err := http.Get("http://localhost:3003/")
		if err != nil {
			t.Fatalf("Root endpoint failed: %v", err)
		}
		defer resp.Body.Close()

		if resp.StatusCode != http.StatusOK {
			t.Errorf("Expected status 200, got %d", resp.StatusCode)
		}

		var response map[string]interface{}
		if err := json.NewDecoder(resp.Body).Decode(&response); err != nil {
			t.Fatalf("Failed to decode root response: %v", err)
		}

		if response["service"] != "database-service" {
			t.Errorf("Expected service 'database-service', got '%s'", response["service"])
		}
	})

	// Shutdown server
	ctx, cancel := context.WithTimeout(context.Background(), time.Second*10)
	defer cancel()
	if err := server.Shutdown(ctx); err != nil {
		t.Errorf("Server shutdown error: %v", err)
	}
}

func TestQueryEndpoint(t *testing.T) {
	if os.Getenv("TEST_INTEGRATION") == "" {
		t.Skip("Skipping integration test - set TEST_INTEGRATION=1 to run")
	}

	// This test would require setting up a test database
	// For now, we'll test the API structure

	queryReq := types.QueryRequest{
		SQL:  "SELECT 1 as test_column",
		Args: []interface{}{},
	}

	reqBody, err := json.Marshal(queryReq)
	if err != nil {
		t.Fatalf("Failed to marshal request: %v", err)
	}

	req, err := http.NewRequest("POST", "http://localhost:3003/query", bytes.NewBuffer(reqBody))
	if err != nil {
		t.Fatalf("Failed to create request: %v", err)
	}

	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("Authorization", "Bearer test-api-key")

	client := &http.Client{Timeout: time.Second * 10}
	resp, err := client.Do(req)
	if err != nil {
		t.Fatalf("Query request failed: %v", err)
	}
	defer resp.Body.Close()

	// Read response body
	body, err := io.ReadAll(resp.Body)
	if err != nil {
		t.Fatalf("Failed to read response body: %v", err)
	}

	fmt.Printf("Query response: %s\n", body)
}
