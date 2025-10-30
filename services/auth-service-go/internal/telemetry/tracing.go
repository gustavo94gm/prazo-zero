package telemetry

import (
	"context"
	"fmt"
	"log"

	"auth-service-go/internal/config"

	"go.opentelemetry.io/otel"
	"go.opentelemetry.io/otel/exporters/otlp/otlptrace/otlptracehttp"
	"go.opentelemetry.io/otel/sdk/resource"
	tracesdk "go.opentelemetry.io/otel/sdk/trace"
	semconv "go.opentelemetry.io/otel/semconv/v1.17.0"
)

func InitTracer(cfg *config.Config) (*tracesdk.TracerProvider, error) {
	if cfg.JaegerAgentHost == "" {
		log.Printf("[JAEGER WARNING] JAEGER_AGENT_HOST is empty, defaulting to 'jaeger'")
		cfg.JaegerAgentHost = "jaeger"
	}
	if cfg.JaegerAgentPort == "" {
		log.Printf("[JAEGER WARNING] JAEGER_AGENT_PORT is empty, defaulting to '4318'")
		cfg.JaegerAgentPort = "4318"
	}

	endpoint := fmt.Sprintf("%s:%s", cfg.JaegerAgentHost, cfg.JaegerAgentPort)
	log.Printf("[JAEGER CONFIG] Initializing tracer with endpoint: %s", endpoint)

	exporter, err := otlptracehttp.New(context.Background(),
		otlptracehttp.WithEndpoint(endpoint),
		otlptracehttp.WithInsecure(),
	)
	if err != nil {
		log.Printf("[JAEGER ERROR] Failed to create exporter: %v", err)
		return nil, err
	}
	
	log.Printf("[JAEGER SUCCESS] Tracer exporter created successfully")

	var sampler tracesdk.Sampler
	switch cfg.JaegerSamplerType {
	case "const":
		sampler = tracesdk.AlwaysSample()
	case "probabilistic":
		sampler = tracesdk.TraceIDRatioBased(cfg.JaegerSamplerParam)
	default:
		log.Printf("unknown sampler type %s, using default (always sample)", cfg.JaegerSamplerType)
		sampler = tracesdk.AlwaysSample()
	}

	tp := tracesdk.NewTracerProvider(
		tracesdk.WithSampler(sampler),
		tracesdk.WithBatcher(exporter),
		tracesdk.WithResource(resource.NewWithAttributes(
			semconv.SchemaURL,
			semconv.ServiceNameKey.String("auth-service"),
		)),
	)

	otel.SetTracerProvider(tp)

	return tp, nil
}