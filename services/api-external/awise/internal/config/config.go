package config

import (
	"time"

	"github.com/spf13/viper"
)

type Config struct {
	Port                     string        `mapstructure:"PORT"`
	Host                     string        `mapstructure:"HOST"`
	JaegerAgentHost          string        `mapstructure:"JAEGER_AGENT_HOST"`
	JaegerAgentPort          string        `mapstructure:"JAEGER_AGENT_PORT"`
	JaegerSamplerType        string        `mapstructure:"JAEGER_SAMPLER_TYPE"`
	JaegerSamplerParam       float64       `mapstructure:"JAEGER_SAMPLER_PARAM"`
	AwiseAuthToken           string        `mapstructure:"AWISE_AUTH_TOKEN"`
	AwiseBranch              string        `mapstructure:"AWISE_BRANCH"`
	AwiseCompany             string        `mapstructure:"AWISE_COMPANY"`
	ServerReadTimeout        time.Duration `mapstructure:"SERVER_READ_TIMEOUT"`
	ServerWriteTimeout       time.Duration `mapstructure:"SERVER_WRITE_TIMEOUT"`
	ServerIdleTimeout        time.Duration `mapstructure:"SERVER_IDLE_TIMEOUT"`
}

func LoadConfig(path string) (config Config, err error) {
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

	viper.AutomaticEnv()
	
	viper.BindEnv("Port", "PORT")
	viper.BindEnv("Host", "HOST")
	viper.BindEnv("JaegerAgentHost", "JAEGER_AGENT_HOST")
	viper.BindEnv("JaegerAgentPort", "JAEGER_AGENT_PORT")
	viper.BindEnv("JaegerSamplerType", "JAEGER_SAMPLER_TYPE")
	viper.BindEnv("JaegerSamplerParam", "JAEGER_SAMPLER_PARAM")
	viper.BindEnv("AwiseAuthToken", "AWISE_AUTH_TOKEN")
	viper.BindEnv("AwiseBranch", "AWISE_BRANCH")
	viper.BindEnv("AwiseCompany", "AWISE_COMPANY")
	viper.BindEnv("ServerReadTimeout", "SERVER_READ_TIMEOUT")
	viper.BindEnv("ServerWriteTimeout", "SERVER_WRITE_TIMEOUT")
	viper.BindEnv("ServerIdleTimeout", "SERVER_IDLE_TIMEOUT")

	viper.BindEnv("Port", "PORT")
	viper.BindEnv("Host", "HOST")
	viper.BindEnv("JaegerAgentHost", "JAEGER_AGENT_HOST")
	viper.BindEnv("JaegerAgentPort", "JAEGER_AGENT_PORT")
	viper.BindEnv("JaegerSamplerType", "JAEGER_SAMPLER_TYPE")
	viper.BindEnv("JaegerSamplerParam", "JAEGER_SAMPLER_PARAM")
	viper.BindEnv("AwiseAuthToken", "AWISE_AUTH_TOKEN")
	viper.BindEnv("AwiseBranch", "AWISE_BRANCH")
	viper.BindEnv("AwiseCompany", "AWISE_COMPANY")
	viper.BindEnv("ServerReadTimeout", "SERVER_READ_TIMEOUT")
	viper.BindEnv("ServerWriteTimeout", "SERVER_WRITE_TIMEOUT")
	viper.BindEnv("ServerIdleTimeout", "SERVER_IDLE_TIMEOUT")

	err = viper.Unmarshal(&config)
	if err != nil {
		return config, err
	}

	if config.Port == "" {
		config.Port = "3003"
	}
	if config.Host == "" {
		config.Host = "0.0.0.0"
	}
	
	if config.ServerReadTimeout == 0 {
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
	}
	
	if config.ServerWriteTimeout == 0 {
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
	}
	
	if config.ServerIdleTimeout == 0 {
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
	}

	return
}