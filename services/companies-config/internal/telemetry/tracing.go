package telemetry

import (
	"context"
	"fmt"

	"companies-config/internal/config"

	"go.opentelemetry.io/otel"
	"go.opentelemetry.io/otel/exporters/otlp/otlptrace/otlptracehttp"
	"go.opentelemetry.io/otel/sdk/resource"
	tracesdk "go.opentelemetry.io/otel/sdk/trace"
	semconv "go.opentelemetry.io/otel/semconv/v1.17.0"
	"go.uber.org/zap"
)

func InitTracer(cfg *config.Config, logger *zap.Logger) (*tracesdk.TracerProvider, error) {
	if cfg.JaegerAgentHost == "" {
		logger.Warn("JAEGER_AGENT_HOST is empty, using default",
			zap.String("default", "jaeger"),
		)
		cfg.JaegerAgentHost = "jaeger"
	}
	if cfg.JaegerAgentPort == "" {
		logger.Warn("JAEGER_AGENT_PORT is empty, using default",
			zap.String("default", "4318"),
		)
		cfg.JaegerAgentPort = "4318"
	}

	endpoint := fmt.Sprintf("%s:%s", cfg.JaegerAgentHost, cfg.JaegerAgentPort)
	logger.Info("initializing tracer",
		zap.String("endpoint", endpoint),
	)

	exporter, err := otlptracehttp.New(context.Background(),
		otlptracehttp.WithEndpoint(endpoint),
		otlptracehttp.WithInsecure(),
	)
	if err != nil {
		logger.Error("failed to create tracer exporter",
			zap.Error(err),
		)
		return nil, err
	}

	logger.Info("tracer exporter created successfully")

	var sampler tracesdk.Sampler
	switch cfg.JaegerSamplerType {
	case "const":
		sampler = tracesdk.AlwaysSample()
	case "probabilistic":
		sampler = tracesdk.TraceIDRatioBased(cfg.JaegerSamplerParam)
	default:
		logger.Warn("unknown sampler type, using default",
			zap.String("sampler_type", cfg.JaegerSamplerType),
			zap.String("default", "always_sample"),
		)
		sampler = tracesdk.AlwaysSample()
	}

	tp := tracesdk.NewTracerProvider(
		tracesdk.WithSampler(sampler),
		tracesdk.WithBatcher(exporter),
		tracesdk.WithResource(resource.NewWithAttributes(
			semconv.SchemaURL,
			semconv.ServiceNameKey.String("companies-service"),
		)),
	)

	otel.SetTracerProvider(tp)

	return tp, nil
}
