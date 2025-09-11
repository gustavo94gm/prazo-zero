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

	DatabaseServiceURL string

	APIKey    string
	JWTSecret string

	EnableTracing   bool
	JaegerEndpoint  string
	ServiceName     string
	RequestTimeout  time.Duration

	RedisURL string

	EventsChannelPrefix    string
	NotificationsChannel   string

	ExternalProductAPIURL string
	ExternalProductAPIKey string

	DefaultAlertDays      int
	MaxProductsPerUser    int
}

func LoadConfig() (*Config, error) {
	config := &Config{
		Host: getEnv("HOST", "0.0.0.0"),
		Port: getEnv("PORT", "3003"),
		Env:  getEnv("GO_ENV", "development"),

		DatabaseServiceURL: getEnv("DATABASE_SERVICE_URL", "http://database-service:3002"),

		APIKey:    getEnv("API_KEY", "dev-api-key-local"),
		JWTSecret: getEnv("JWT_SECRET", ""),

		EnableTracing:  getEnvBool("ENABLE_TRACING", true),
		JaegerEndpoint: getEnv("JAEGER_ENDPOINT", "http://jaeger:4318/v1/traces"),
		ServiceName:    getEnv("SERVICE_NAME", "product-service"),

		RedisURL: getEnv("REDIS_URL", "redis://localhost:6379"),

		EventsChannelPrefix:  getEnv("EVENTS_CHANNEL_PREFIX", "product_events"),
		NotificationsChannel: getEnv("NOTIFICATIONS_CHANNEL", "notifications"),

		ExternalProductAPIURL: getEnv("EXTERNAL_PRODUCT_API_URL", ""),
		ExternalProductAPIKey: getEnv("EXTERNAL_PRODUCT_API_KEY", ""),

		DefaultAlertDays:   getEnvInt("DEFAULT_ALERT_DAYS", 7),
		MaxProductsPerUser: getEnvInt("MAX_PRODUCTS_PER_USER", 1000),
	}

	requestTimeoutStr := getEnv("REQUEST_TIMEOUT", "30s")
	timeout, err := time.ParseDuration(requestTimeoutStr)
	if err != nil {
		return nil, fmt.Errorf("invalid REQUEST_TIMEOUT format: %v", err)
	}
	config.RequestTimeout = timeout

	return config, nil
}

func getEnv(key, defaultValue string) string {
	if value := os.Getenv(key); value != "" {
		return value
	}
	return defaultValue
}

func getEnvBool(key string, defaultValue bool) bool {
	if value := os.Getenv(key); value != "" {
		result, err := strconv.ParseBool(value)
		if err != nil {
			return defaultValue
		}
		return result
	}
	return defaultValue
}

func getEnvInt(key string, defaultValue int) int {
	if value := os.Getenv(key); value != "" {
		result, err := strconv.Atoi(value)
		if err != nil {
			return defaultValue
		}
		return result
	}
	return defaultValue
}