package telemetry

import (
	"context"
	"database-service/internal/config"
	"fmt"
	"log"
	"strings"
	"time"

	"go.opentelemetry.io/otel"
	"go.opentelemetry.io/otel/exporters/otlp/otlptrace/otlptracehttp"
	"go.opentelemetry.io/otel/propagation"
	"go.opentelemetry.io/otel/sdk/resource"
	"go.opentelemetry.io/otel/sdk/trace"
	semconv "go.opentelemetry.io/otel/semconv/v1.26.0"
	oteltrace "go.opentelemetry.io/otel/trace"
)

type TracingProvider struct {
	provider *trace.TracerProvider
	config   *config.Config
}

func NewTracingProvider(cfg *config.Config) (*TracingProvider, error) {
	if !cfg.EnableTracing {
		log.Println("Tracing is disabled, skipping initialization")
		return &TracingProvider{config: cfg}, nil
	}

	jaegerEndpoint := getJaegerEndpoint(cfg)
	log.Printf("Initializing tracing with Jaeger endpoint: %s", jaegerEndpoint)

	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()

	exporter, err := otlptracehttp.New(ctx,
		otlptracehttp.WithEndpoint(jaegerEndpoint),
		otlptracehttp.WithURLPath("/v1/traces"),
		otlptracehttp.WithInsecure(),
	)
	if err != nil {
		if cfg.IsDevelopment() {
			log.Printf("Warning: Failed to create Jaeger exporter: %v (continuing without tracing)", err)
			return &TracingProvider{config: cfg}, nil
		}
		return nil, fmt.Errorf("failed to create Jaeger exporter: %v", err)
	}

	res := resource.NewSchemaless(
		semconv.ServiceName("database-service"),
		semconv.ServiceVersion("0.1.0"),
		semconv.ServiceInstanceID(fmt.Sprintf("database-service-%d", time.Now().Unix())),
		semconv.DeploymentEnvironment(cfg.Env),
	)

	resource, err := resource.Merge(
		resource.Default(),
		res,
	)
	if err != nil {
		return nil, fmt.Errorf("failed to create resource: %v", err)
	}

	provider := trace.NewTracerProvider(
		trace.WithBatcher(exporter,
			trace.WithBatchTimeout(time.Second),
			trace.WithMaxExportBatchSize(512),
		),
		trace.WithResource(resource),
		trace.WithSampler(getSampler(cfg)),
	)

	otel.SetTracerProvider(provider)

	otel.SetTextMapPropagator(propagation.NewCompositeTextMapPropagator(
		propagation.TraceContext{},
		propagation.Baggage{},
	))

	log.Printf("Tracing initialized successfully with Jaeger endpoint: %s", jaegerEndpoint)

	return &TracingProvider{
		provider: provider,
		config:   cfg,
	}, nil
}

func getJaegerEndpoint(cfg *config.Config) string {
	if endpoint := cfg.JaegerEndpoint; endpoint != "" {
		if strings.HasSuffix(endpoint, "/v1/traces") {
			return strings.TrimSuffix(endpoint, "/v1/traces")
		}
		return endpoint
	}
	return "http://localhost:4318"
}

func getSampler(cfg *config.Config) trace.Sampler {
	if cfg.IsDevelopment() {
		return trace.AlwaysSample()
	}
	return trace.ParentBased(trace.TraceIDRatioBased(0.1))
}

func (tp *TracingProvider) Shutdown(ctx context.Context) error {
	if tp.provider == nil {
		return nil
	}

	log.Println("Shutting down tracing provider...")
	return tp.provider.Shutdown(ctx)
}

func (tp *TracingProvider) GetTracer(name string) oteltrace.Tracer {
	if tp.provider == nil {
		return otel.Tracer(name)
	}
	return tp.provider.Tracer(name)
}

func (tp *TracingProvider) Health() map[string]interface{} {
	status := map[string]interface{}{
		"enabled": tp.config.EnableTracing,
	}

	if tp.provider != nil {
		status["status"] = "healthy"
		status["endpoint"] = getJaegerEndpoint(tp.config)
	} else {
		status["status"] = "disabled"
	}

	return status
}
