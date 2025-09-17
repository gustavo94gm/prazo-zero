package telemetry

import (
	"context"
	"log"

	"auth-service-go/internal/config"

	"go.opentelemetry.io/otel"
	"go.opentelemetry.io/otel/exporters/otlp/otlptrace/otlptracehttp"
	"go.opentelemetry.io/otel/sdk/resource"
	tracesdk "go.opentelemetry.io/otel/sdk/trace"
	semconv "go.opentelemetry.io/otel/semconv/v1.17.0"
)

func InitTracer(cfg *config.Config) (*tracesdk.TracerProvider, error) {
	exporter, err := otlptracehttp.New(context.Background(),
		otlptracehttp.WithEndpoint(cfg.JaegerAgentHost+":"+cfg.JaegerAgentPort),
		otlptracehttp.WithInsecure(),
	)
	if err != nil {
		return nil, err
	}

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