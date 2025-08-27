package config

import (
	"fmt"
	"os"
	"strconv"
	"time"
)

type Config struct {
	Host string
	Port string
	Env  string

	DatabaseURL string
	DB          DBConfig

	RedisURL  string
	CacheTTL  time.Duration
	CacheSize int

	APIKey string

	EnableTracing  bool
	JaegerEndpoint string
	ServiceName    string
}

type DBConfig struct {
	MinConns        int32
	MaxConns        int32
	MaxConnLifetime time.Duration
	MaxConnIdleTime time.Duration
	HealthCheck     time.Duration
}

func LoadConfig() (*Config, error) {
	cfg := &Config{
		Host: getEnvOrDefault("HOST", "0.0.0.0"),
		Port: getEnvOrDefault("PORT", "3002"),
		Env:  getEnvOrDefault("GO_ENV", "production"),
	}

	cfg.DatabaseURL = os.Getenv("DATABASE_URL")
	if cfg.DatabaseURL == "" {
		return nil, fmt.Errorf("DATABASE_URL environment variable is required")
	}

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

	maxConnLifetimeStr := getEnvOrDefault("DB_MAX_CONN_LIFETIME", "1h")
	maxConnLifetime, err := time.ParseDuration(maxConnLifetimeStr)
	if err != nil {
		return nil, fmt.Errorf("invalid DB_MAX_CONN_LIFETIME: %v", err)
	}
	cfg.DB.MaxConnLifetime = maxConnLifetime

	maxConnIdleTimeStr := getEnvOrDefault("DB_MAX_CONN_IDLE_TIME", "30m")
	maxConnIdleTime, err := time.ParseDuration(maxConnIdleTimeStr)
	if err != nil {
		return nil, fmt.Errorf("invalid DB_MAX_CONN_IDLE_TIME: %v", err)
	}
	cfg.DB.MaxConnIdleTime = maxConnIdleTime

	cfg.DB.HealthCheck = 1 * time.Minute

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

	cfg.APIKey = getEnvOrDefault("API_KEY", "dev-api-key")
	
	if cfg.IsDevelopment() && cfg.APIKey == "your_secure_api_key_here" {
		cfg.APIKey = "dev-api-key-local"
	}

	enableTracingStr := getEnvOrDefault("ENABLE_TRACING", "false")
	cfg.EnableTracing = enableTracingStr == "true"
	cfg.JaegerEndpoint = getEnvOrDefault("JAEGER_ENDPOINT", "http://localhost:4318/v1/traces")
	cfg.ServiceName = getEnvOrDefault("SERVICE_NAME", "database-service")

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
