package config

import (
	"time"

	"github.com/spf13/viper"
)

type AwiseCredentials struct {
	AuthToken string
	Branch    string
	Company   string
}

type Config struct {
	Port                     string        `mapstructure:"PORT"`
	Host                     string        `mapstructure:"HOST"`
	DBSource                 string        `mapstructure:"DB_SOURCE"`
	JWTSecret                string        `mapstructure:"JWT_SECRET"`
	JaegerAgentHost          string        `mapstructure:"JAEGER_AGENT_HOST"`
	JaegerAgentPort          string        `mapstructure:"JAEGER_AGENT_PORT"`
	JaegerSamplerType        string        `mapstructure:"JAEGER_SAMPLER_TYPE"`
	JaegerSamplerParam       float64       `mapstructure:"JAEGER_SAMPLER_PARAM"`
	ServerReadTimeout        time.Duration `mapstructure:"SERVER_READ_TIMEOUT"`
	ServerWriteTimeout       time.Duration `mapstructure:"SERVER_WRITE_TIMEOUT"`
	ServerIdleTimeout        time.Duration `mapstructure:"SERVER_IDLE_TIMEOUT"`
	UserCredentialsMap       map[string]AwiseCredentials
}

func LoadConfig(path string) (config Config, err error) {
	viper.AutomaticEnv()
	
	viper.SetConfigName(".env")
	viper.SetConfigType("env")
	viper.AddConfigPath(path)
	viper.AddConfigPath(".")

	viper.SetDefault("PORT", "3003")
	viper.SetDefault("HOST", "0.0.0.0")
	viper.SetDefault("JAEGER_AGENT_HOST", "jaeger")
	viper.SetDefault("JAEGER_AGENT_PORT", "4318")
	viper.SetDefault("JAEGER_SAMPLER_TYPE", "const")
	viper.SetDefault("JAEGER_SAMPLER_PARAM", 1.0)

	if err := viper.ReadInConfig(); err != nil {
	}

	config.Port = viper.GetString("PORT")
	config.Host = viper.GetString("HOST")
	config.DBSource = viper.GetString("DB_SOURCE")
	config.JaegerAgentHost = viper.GetString("JAEGER_AGENT_HOST")
	config.JaegerAgentPort = viper.GetString("JAEGER_AGENT_PORT")
	config.JaegerSamplerType = viper.GetString("JAEGER_SAMPLER_TYPE")
	config.JaegerSamplerParam = viper.GetFloat64("JAEGER_SAMPLER_PARAM")
	config.JWTSecret = viper.GetString("JWT_SECRET")

	if config.Port == "" {
		config.Port = "3003"
	}
	if config.Host == "" {
		config.Host = "0.0.0.0"
	}
	
	readTimeoutStr := viper.GetString("SERVER_READ_TIMEOUT")
	if readTimeoutStr != "" {
		if duration, err := time.ParseDuration(readTimeoutStr); err == nil {
			config.ServerReadTimeout = duration
		} else {
			config.ServerReadTimeout = 30 * time.Second
		}
	} else {
		config.ServerReadTimeout = 30 * time.Second
	}
	
	writeTimeoutStr := viper.GetString("SERVER_WRITE_TIMEOUT")
	if writeTimeoutStr != "" {
		if duration, err := time.ParseDuration(writeTimeoutStr); err == nil {
			config.ServerWriteTimeout = duration
		} else {
			config.ServerWriteTimeout = 30 * time.Second
		}
	} else {
		config.ServerWriteTimeout = 30 * time.Second
	}
	
	idleTimeoutStr := viper.GetString("SERVER_IDLE_TIMEOUT")
	if idleTimeoutStr != "" {
		if duration, err := time.ParseDuration(idleTimeoutStr); err == nil {
			config.ServerIdleTimeout = duration
		} else {
			config.ServerIdleTimeout = 120 * time.Second
		}
	} else {
		config.ServerIdleTimeout = 120 * time.Second
	}

	return config, nil
}
