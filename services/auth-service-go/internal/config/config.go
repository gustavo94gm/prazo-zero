package config

import (
	"os"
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
	ResendAPIKey             string        `mapstructure:"RESEND_API_KEY"`
	ResendFromEmail          string        `mapstructure:"RESEND_FROM_EMAIL"`
	AppName                  string        `mapstructure:"APP_NAME"`
	AppURL                   string        `mapstructure:"APP_URL"`
	JaegerAgentHost          string        `mapstructure:"JAEGER_AGENT_HOST"`
	JaegerAgentPort          string        `mapstructure:"JAEGER_AGENT_PORT"`
	JaegerSamplerType        string        `mapstructure:"JAEGER_SAMPLER_TYPE"`
	JaegerSamplerParam       float64       `mapstructure:"JAEGER_SAMPLER_PARAM"`
}

func LoadConfig(path string) (config Config, err error) {
	viper.AddConfigPath(path)
	viper.SetConfigName(".env")
	viper.SetConfigType("env")

	viper.AutomaticEnv()

	_ = viper.ReadInConfig()

	err = viper.Unmarshal(&config)
	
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
	
	return
}