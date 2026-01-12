package config

import (
	"fmt"
	"os"
	"time"

	"github.com/spf13/viper"
)

type Config struct {
	Port                string        `mapstructure:"PORT"`
	DBSource            string        `mapstructure:"DB_SOURCE"`
	JWTSecret           string        `mapstructure:"JWT_SECRET"`
	InviteExpiryHours   int           `mapstructure:"INVITE_EXPIRY_HOURS"`
	LogLevel            string        `mapstructure:"LOG_LEVEL"`
	JaegerAgentHost     string        `mapstructure:"JAEGER_AGENT_HOST"`
	JaegerAgentPort     string        `mapstructure:"JAEGER_AGENT_PORT"`
	JaegerSamplerType   string        `mapstructure:"JAEGER_SAMPLER_TYPE"`
	JaegerSamplerParam  float64       `mapstructure:"JAEGER_SAMPLER_PARAM"`
	ResendAPIKey        string        `mapstructure:"RESEND_API_KEY"`
	ResendFromEmail     string        `mapstructure:"RESEND_FROM_EMAIL"`
	AppName             string        `mapstructure:"APP_NAME"`
	AppURL              string        `mapstructure:"APP_URL"`
}

func LoadConfig(path string) (config Config, err error) {
	viper.AutomaticEnv()

	viper.SetConfigName(".env")
	viper.SetConfigType("env")
	viper.AddConfigPath(path)
	viper.AddConfigPath(".")

	viper.SetDefault("PORT", "3002")
	viper.SetDefault("INVITE_EXPIRY_HOURS", 168)
	viper.SetDefault("LOG_LEVEL", "info")
	viper.SetDefault("JAEGER_AGENT_HOST", "jaeger")
	viper.SetDefault("JAEGER_AGENT_PORT", "4318")
	viper.SetDefault("JAEGER_SAMPLER_TYPE", "const")
	viper.SetDefault("JAEGER_SAMPLER_PARAM", 1.0)
	viper.SetDefault("APP_NAME", "Prazo-zero")

	if err := viper.ReadInConfig(); err != nil {
	}

	err = viper.Unmarshal(&config)
	if err != nil {
		return config, err
	}

	if config.Port == "" {
		config.Port = os.Getenv("PORT")
	}
	if config.DBSource == "" {
		config.DBSource = os.Getenv("DB_SOURCE")
	}
	if config.JWTSecret == "" {
		config.JWTSecret = os.Getenv("JWT_SECRET")
	}

	if config.JaegerAgentHost == "" {
		if envHost := os.Getenv("JAEGER_AGENT_HOST"); envHost != "" {
			config.JaegerAgentHost = envHost
		} else {
			config.JaegerAgentHost = "jaeger"
		}
	}
	if config.JaegerAgentPort == "" {
		if envPort := os.Getenv("JAEGER_AGENT_PORT"); envPort != "" {
			config.JaegerAgentPort = envPort
		} else {
			config.JaegerAgentPort = "4318"
		}
	}
	if config.JaegerSamplerType == "" {
		if envType := os.Getenv("JAEGER_SAMPLER_TYPE"); envType != "" {
			config.JaegerSamplerType = envType
		} else {
			config.JaegerSamplerType = "const"
		}
	}
	if config.JaegerSamplerParam == 0 {
		config.JaegerSamplerParam = 1.0
	}

	if config.ResendAPIKey == "" {
		config.ResendAPIKey = os.Getenv("RESEND_API_KEY")
	}
	if config.ResendFromEmail == "" {
		config.ResendFromEmail = os.Getenv("RESEND_FROM_EMAIL")
	}
	if config.AppURL == "" {
		config.AppURL = os.Getenv("APP_URL")
	}

	return config, nil
}

func (c *Config) Validate() error {
	if c.DBSource == "" {
		return fmt.Errorf("DB_SOURCE is required")
	}
	if c.JWTSecret == "" {
		return fmt.Errorf("JWT_SECRET is required")
	}
	if len(c.JWTSecret) < 32 {
		return fmt.Errorf("JWT_SECRET must be at least 32 characters")
	}
	if c.Port == "" {
		return fmt.Errorf("PORT is required")
	}
	if c.InviteExpiryHours <= 0 {
		return fmt.Errorf("INVITE_EXPIRY_HOURS must be positive")
	}
	return nil
}

func (c *Config) GetInviteExpiry() time.Duration {
	return time.Duration(c.InviteExpiryHours) * time.Hour
}
