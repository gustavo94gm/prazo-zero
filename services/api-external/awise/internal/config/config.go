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
	viper.AddConfigPath(path)
	viper.SetConfigName(".env")
	viper.SetConfigType("env")

	viper.AutomaticEnv()

	_ = viper.ReadInConfig()

	err = viper.Unmarshal(&config)

	return
}