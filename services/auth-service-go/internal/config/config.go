package config

import (
	"fmt"
	"net/url"
	"os"
	"strings"
	"time"

	"github.com/spf13/viper"
)

type Config struct {
	Port                     string        `mapstructure:"PORT"`
	DBSource                 string        `mapstructure:"DB_SOURCE"`
	JWTSecret                string        `mapstructure:"JWT_SECRET"`
	AccessTokenTTL           time.Duration `mapstructure:"JWT_ACCESS_TOKEN_TTL"`
	RefreshTokenTTL          time.Duration `mapstructure:"JWT_REFRESH_TOKEN_TTL"`
	GoogleOAuthClientID      string        `mapstructure:"GOOGLE_OAUTH_CLIENT_ID"`
	GoogleOAuthClientSecret  string        `mapstructure:"GOOGLE_OAUTH_CLIENT_SECRET"`
	GoogleOAuthRedirectURL   string        `mapstructure:"GOOGLE_OAUTH_REDIRECT_URL"`
	FrontendURL              string        `mapstructure:"FRONTEND_URL"`
	ResendAPIKey             string        `mapstructure:"RESEND_API_KEY"`
	ResendFromEmail          string        `mapstructure:"RESEND_FROM_EMAIL"`
	AppName                  string        `mapstructure:"APP_NAME"`
	AppURL                   string        `mapstructure:"APP_URL"`
	CookieDomain             string        `mapstructure:"COOKIE_DOMAIN"`
	JaegerAgentHost          string        `mapstructure:"JAEGER_AGENT_HOST"`
	JaegerAgentPort          string        `mapstructure:"JAEGER_AGENT_PORT"`
	JaegerSamplerType        string        `mapstructure:"JAEGER_SAMPLER_TYPE"`
	JaegerSamplerParam       float64       `mapstructure:"JAEGER_SAMPLER_PARAM"`
}

func LoadConfig(path string) (config Config, err error) {
	viper.AutomaticEnv()
	
	viper.SetConfigName(".env")
	viper.SetConfigType("env")
	viper.AddConfigPath(path)
	viper.AddConfigPath(".")

	viper.SetDefault("PORT", "3001")
	viper.SetDefault("JWT_ACCESS_TOKEN_TTL", "15m")
	viper.SetDefault("JWT_REFRESH_TOKEN_TTL", "168h")
	viper.SetDefault("FRONTEND_URL", "http://localhost:4000")
	viper.SetDefault("JAEGER_AGENT_HOST", "jaeger")
	viper.SetDefault("JAEGER_AGENT_PORT", "4318")
	viper.SetDefault("JAEGER_SAMPLER_TYPE", "const")
	viper.SetDefault("JAEGER_SAMPLER_PARAM", 1.0)

	if err := viper.ReadInConfig(); err != nil {
	}

	err = viper.Unmarshal(&config)
	if err != nil {
		return config, err
	}
	
	if accessTTLStr := viper.GetString("JWT_ACCESS_TOKEN_TTL"); accessTTLStr != "" {
		config.AccessTokenTTL, err = time.ParseDuration(accessTTLStr)
		if err != nil {
			return config, fmt.Errorf("invalid JWT_ACCESS_TOKEN_TTL format '%s': %w", accessTTLStr, err)
		}
	}
	
	if refreshTTLStr := viper.GetString("JWT_REFRESH_TOKEN_TTL"); refreshTTLStr != "" {
		config.RefreshTokenTTL, err = time.ParseDuration(refreshTTLStr)
		if err != nil {
			return config, fmt.Errorf("invalid JWT_REFRESH_TOKEN_TTL format '%s': %w", refreshTTLStr, err)
		}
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
	if config.GoogleOAuthClientID == "" {
		config.GoogleOAuthClientID = os.Getenv("GOOGLE_OAUTH_CLIENT_ID")
	}
	if config.GoogleOAuthClientSecret == "" {
		config.GoogleOAuthClientSecret = os.Getenv("GOOGLE_OAUTH_CLIENT_SECRET")
	}
	if config.GoogleOAuthRedirectURL == "" {
		config.GoogleOAuthRedirectURL = os.Getenv("GOOGLE_OAUTH_REDIRECT_URL")
	}
	if config.ResendAPIKey == "" {
		config.ResendAPIKey = os.Getenv("RESEND_API_KEY")
	}
	if config.ResendFromEmail == "" {
		config.ResendFromEmail = os.Getenv("RESEND_FROM_EMAIL")
	}
	if config.AppName == "" {
		config.AppName = os.Getenv("APP_NAME")
	}
	if config.AppURL == "" {
		config.AppURL = os.Getenv("APP_URL")
	}
	if config.CookieDomain == "" {
		config.CookieDomain = os.Getenv("COOKIE_DOMAIN")
	}
	if config.FrontendURL == "" {
		if envURL := os.Getenv("FRONTEND_URL"); envURL != "" {
			config.FrontendURL = envURL
		} else {
			config.FrontendURL = "http://localhost:4000"
		}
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

	if config.CookieDomain == "" && config.AppURL != "" {
		if u, err := url.Parse(config.AppURL); err == nil {
			host := u.Host
			if idx := strings.Index(host, ":"); idx != -1 {
				host = host[:idx]
			}
			if strings.HasSuffix(host, "prazozero.com.br") {
				config.CookieDomain = "prazozero.com.br"
			}
		}
	}
	
	return config, nil
}

func (c *Config) Validate() error {
	if c.JWTSecret == "" {
		return fmt.Errorf("JWT_SECRET is required")
	}
	if len(c.JWTSecret) < 32 {
		return fmt.Errorf("JWT_SECRET must be at least 32 characters")
	}
	if c.DBSource == "" {
		return fmt.Errorf("DB_SOURCE is required")
	}
	if c.AccessTokenTTL == 0 {
		return fmt.Errorf("JWT_ACCESS_TOKEN_TTL is required")
	}
	if c.RefreshTokenTTL == 0 {
		return fmt.Errorf("JWT_REFRESH_TOKEN_TTL is required")
	}
	if c.Port == "" {
		return fmt.Errorf("PORT is required")
	}
	return nil
}