package config

import (
	"fmt"
	"os"
	"time"
)

// Config holds all configuration for the product service
type Config struct {
	// Server configuration
	Host string
	Port string
	Env  string

	// Database Service configuration (we communicate with database-service, not directly with DB)
	DatabaseServiceURL string

	// Security
	APIKey string

	// Tracing
	EnableTracing  bool
	JaegerEndpoint string
	ServiceName    string

	// Request timeout for external services
	RequestTimeout time.Duration
}

// LoadConfig loads configuration from environment variables
func LoadConfig() (*Config, error) {
	cfg := &Config{
		Host: getEnvOrDefault("HOST", "0.0.0.0"),
		Port: getEnvOrDefault("PORT", "3003"),
		Env:  getEnvOrDefault("GO_ENV", "production"),
	}

	// Database Service configuration
	cfg.DatabaseServiceURL = os.Getenv("DATABASE_SERVICE_URL")
	if cfg.DatabaseServiceURL == "" {
		cfg.DatabaseServiceURL = getEnvOrDefault("DATABASE_SERVICE_URL", "http://database-service:3002")
	}

	// Security - API key for authentication
	cfg.APIKey = getEnvOrDefault("API_KEY", "dev-api-key")
	
	// In development, allow a default API key
	if cfg.IsDevelopment() && cfg.APIKey == "your_secure_api_key_here" {
		cfg.APIKey = "dev-api-key-local"
	}

	// Tracing configuration
	enableTracingStr := getEnvOrDefault("ENABLE_TRACING", "true")
	cfg.EnableTracing = enableTracingStr == "true"
	cfg.JaegerEndpoint = getEnvOrDefault("JAEGER_ENDPOINT", "http://localhost:4318/v1/traces")
	cfg.ServiceName = getEnvOrDefault("SERVICE_NAME", "product-service")

	// Request timeout for external service calls
	timeoutStr := getEnvOrDefault("REQUEST_TIMEOUT", "30s")
	timeout, err := time.ParseDuration(timeoutStr)
	if err != nil {
		return nil, fmt.Errorf("invalid REQUEST_TIMEOUT: %v", err)
	}
	cfg.RequestTimeout = timeout

	return cfg, nil
}

// getEnvOrDefault returns environment variable value or default if not set
func getEnvOrDefault(key, defaultValue string) string {
	if value := os.Getenv(key); value != "" {
		return value
	}
	return defaultValue
}

// IsProduction returns true if running in production environment
func (c *Config) IsProduction() bool {
	return c.Env == "production"
}

// IsDevelopment returns true if running in development environment
func (c *Config) IsDevelopment() bool {
	return c.Env == "development"
}
