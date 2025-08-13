package config

import (
	"fmt"
	"os"
	"strconv"
	"time"
)

// Config holds all configuration for the database service
type Config struct {
	// Server configuration
	Host string
	Port string
	Env  string

	// Database configuration
	DatabaseURL string
	DB          DBConfig

	// Redis configuration
	RedisURL  string
	CacheTTL  time.Duration
	CacheSize int

	// Security
	APIKey string

	// Tracing
	EnableTracing  bool
	JaegerEndpoint string
	ServiceName    string
}

// DBConfig holds database connection pool configuration
type DBConfig struct {
	MinConns        int32
	MaxConns        int32
	MaxConnLifetime time.Duration
	MaxConnIdleTime time.Duration
	HealthCheck     time.Duration
}

// LoadConfig loads configuration from environment variables
func LoadConfig() (*Config, error) {
	cfg := &Config{
		Host: getEnvOrDefault("HOST", "0.0.0.0"),
		Port: getEnvOrDefault("PORT", "3002"),
		Env:  getEnvOrDefault("GO_ENV", "production"), // Changed from NODE_ENV to GO_ENV
	}

	// Database configuration
	cfg.DatabaseURL = os.Getenv("DATABASE_URL")
	if cfg.DatabaseURL == "" {
		return nil, fmt.Errorf("DATABASE_URL environment variable is required")
	}

	// Parse database pool configuration with correct environment variable names
	minConns, err := strconv.Atoi(getEnvOrDefault("DB_MIN_CONNS", "2"))
	if err != nil {
		return nil, fmt.Errorf("invalid DB_MIN_CONNS: %v", err)
	}
	cfg.DB.MinConns = int32(minConns)

	maxConns, err := strconv.Atoi(getEnvOrDefault("DB_MAX_CONNS", "10"))
	if err != nil {
		return nil, fmt.Errorf("invalid DB_MAX_CONNS: %v", err)
	}
	cfg.DB.MaxConns = int32(maxConns)

	// Parse connection lifetime (expects duration string like "1h", "30m")
	maxConnLifetimeStr := getEnvOrDefault("DB_MAX_CONN_LIFETIME", "1h")
	maxConnLifetime, err := time.ParseDuration(maxConnLifetimeStr)
	if err != nil {
		return nil, fmt.Errorf("invalid DB_MAX_CONN_LIFETIME: %v", err)
	}
	cfg.DB.MaxConnLifetime = maxConnLifetime

	// Parse idle timeout (expects duration string like "30m", "15m")
	maxConnIdleTimeStr := getEnvOrDefault("DB_MAX_CONN_IDLE_TIME", "30m")
	maxConnIdleTime, err := time.ParseDuration(maxConnIdleTimeStr)
	if err != nil {
		return nil, fmt.Errorf("invalid DB_MAX_CONN_IDLE_TIME: %v", err)
	}
	cfg.DB.MaxConnIdleTime = maxConnIdleTime

	cfg.DB.HealthCheck = 1 * time.Minute

	// Redis configuration with corrected variable names
	cfg.RedisURL = getEnvOrDefault("REDIS_URL", "")

	cacheTTL, err := strconv.Atoi(getEnvOrDefault("REDIS_DEFAULT_TTL", "300"))
	if err != nil {
		return nil, fmt.Errorf("invalid REDIS_DEFAULT_TTL: %v", err)
	}
	cfg.CacheTTL = time.Duration(cacheTTL) * time.Second

	cacheSize, err := strconv.Atoi(getEnvOrDefault("CACHE_MAX_SIZE", "1000"))
	if err != nil {
		return nil, fmt.Errorf("invalid CACHE_MAX_SIZE: %v", err)
	}
	cfg.CacheSize = cacheSize

	// Security - make API_KEY optional for development
	cfg.APIKey = getEnvOrDefault("API_KEY", "dev-api-key")
	
	// In development, allow a default API key
	if cfg.IsDevelopment() && cfg.APIKey == "your_secure_api_key_here" {
		cfg.APIKey = "dev-api-key-local"
	}

	// Tracing
	enableTracingStr := getEnvOrDefault("ENABLE_TRACING", "false")
	cfg.EnableTracing = enableTracingStr == "true"
	cfg.JaegerEndpoint = getEnvOrDefault("JAEGER_ENDPOINT", "http://localhost:4318/v1/traces")
	cfg.ServiceName = getEnvOrDefault("SERVICE_NAME", "database-service")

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
