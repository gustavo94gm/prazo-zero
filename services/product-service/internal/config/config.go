package config

import (
	"fmt"
	"os"
	"time"
)

type Config struct {
	// Server configuration
	Host string
	Port string
	Env  string

	DatabaseServiceURL string

	JWTSecret string

	APIKey string

	EnableTracing  bool
	JaegerEndpoint string
	ServiceName    string

	RequestTimeout time.Duration
}

func LoadConfig() (*Config, error) {
	cfg := &Config{
		Host: getEnvOrDefault("HOST", "0.0.0.0"),
		Port: getEnvOrDefault("PORT", "3003"),
		Env:  getEnvOrDefault("GO_ENV", "production"),
	}

	cfg.DatabaseServiceURL = os.Getenv("DATABASE_SERVICE_URL")
	if cfg.DatabaseServiceURL == "" {
		cfg.DatabaseServiceURL = getEnvOrDefault("DATABASE_SERVICE_URL", "http://database-service:3002")
	}

	cfg.JWTSecret = os.Getenv("JWT_SECRET")
	if cfg.JWTSecret == "" {
		return nil, fmt.Errorf("JWT_SECRET environment variable is required")
	}

	cfg.APIKey = os.Getenv("API_KEY")
	if cfg.APIKey == "" {
		return nil, fmt.Errorf("API_KEY environment variable is required")
	}

	enableTracingStr := getEnvOrDefault("ENABLE_TRACING", "true")
	cfg.EnableTracing = enableTracingStr == "true"
	cfg.JaegerEndpoint = getEnvOrDefault("JAEGER_ENDPOINT", "http://localhost:4318/v1/traces")
	cfg.ServiceName = getEnvOrDefault("SERVICE_NAME", "product-service")

	timeoutStr := getEnvOrDefault("REQUEST_TIMEOUT", "30s")
	timeout, err := time.ParseDuration(timeoutStr)
	if err != nil {
		return nil, fmt.Errorf("invalid REQUEST_TIMEOUT: %v", err)
	}
	cfg.RequestTimeout = timeout

	return cfg, nil
}

func getEnvOrDefault(key, defaultValue string) string {
	if value := os.Getenv(key); value != "" {
		return value
	}
	return defaultValue
}

func (c *Config) IsProduction() bool {
	return c.Env == "production"
}

func (c *Config) IsDevelopment() bool {
	return c.Env == "development"
}
