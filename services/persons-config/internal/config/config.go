package config

import (
	"os"
	"strconv"
)

type Config struct {
	Port              string
	DatabaseURL       string
	JWTSecret         string
	InviteExpiryHours int
	LogLevel          string
}

func Load() (*Config, error) {
	inviteExpiryHours, err := strconv.Atoi(getEnv("INVITE_EXPIRY_HOURS", "168"))
	if err != nil {
		inviteExpiryHours = 168
	}

	config := &Config{
		Port:              getEnv("PORT", "8080"),
		DatabaseURL:       getEnv("DATABASE_URL", ""),
		JWTSecret:         getEnv("JWT_SECRET", "default-secret"),
		InviteExpiryHours: inviteExpiryHours,
		LogLevel:          getEnv("LOG_LEVEL", "info"),
	}

	return config, nil
}

func getEnv(key, defaultValue string) string {
	if value := os.Getenv(key); value != "" {
		return value
	}
	return defaultValue
}