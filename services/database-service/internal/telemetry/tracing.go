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

// TracingProvider holds the tracing configuration
type TracingProvider struct {
	provider *trace.TracerProvider
	config   *config.Config
}

// NewTracingProvider creates a new tracing provider with Jaeger OTLP exporter
func NewTracingProvider(cfg *config.Config) (*TracingProvider, error) {
	// Skip tracing initialization if disabled
	if !cfg.EnableTracing {
		log.Println("Tracing is disabled, skipping initialization")
		return &TracingProvider{config: cfg}, nil
	}

	// Create OTLP HTTP exporter for Jaeger
	jaegerEndpoint := getJaegerEndpoint(cfg)
	log.Printf("Initializing tracing with Jaeger endpoint: %s", jaegerEndpoint)

	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()

	exporter, err := otlptracehttp.New(ctx,
		otlptracehttp.WithEndpoint(jaegerEndpoint),
		otlptracehttp.WithURLPath("/v1/traces"),
		otlptracehttp.WithInsecure(), // For local development
	)
	if err != nil {
		if cfg.IsDevelopment() {
			log.Printf("Warning: Failed to create Jaeger exporter: %v (continuing without tracing)", err)
			return &TracingProvider{config: cfg}, nil
		}
		return nil, fmt.Errorf("failed to create Jaeger exporter: %v", err)
	}

	// Create resource with service information
	res := resource.NewSchemaless(
		semconv.ServiceName("database-service"),
		semconv.ServiceVersion("0.1.0"),
		semconv.ServiceInstanceID(fmt.Sprintf("database-service-%d", time.Now().Unix())),
		semconv.DeploymentEnvironment(cfg.Env),
	)

	// Merge with default resource
	resource, err := resource.Merge(
		resource.Default(),
		res,
	)
	if err != nil {
		return nil, fmt.Errorf("failed to create resource: %v", err)
	}

	// Create tracer provider
	provider := trace.NewTracerProvider(
		trace.WithBatcher(exporter,
			trace.WithBatchTimeout(time.Second),
			trace.WithMaxExportBatchSize(512),
		),
		trace.WithResource(resource),
		trace.WithSampler(getSampler(cfg)),
	)

	// Set global tracer provider
	otel.SetTracerProvider(provider)

	// Set global text map propagator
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

// getJaegerEndpoint returns the Jaeger OTLP endpoint URL (base URL only)
func getJaegerEndpoint(cfg *config.Config) string {
	if endpoint := cfg.JaegerEndpoint; endpoint != "" {
		// Remove /v1/traces suffix if present to get base URL
		if strings.HasSuffix(endpoint, "/v1/traces") {
			return strings.TrimSuffix(endpoint, "/v1/traces")
		}
		return endpoint
	}
	// Default Jaeger OTLP HTTP endpoint (base URL)
	return "http://localhost:4318"
}

// getSampler returns the appropriate sampler based on environment
func getSampler(cfg *config.Config) trace.Sampler {
	if cfg.IsDevelopment() {
		// Sample all traces in development
		return trace.AlwaysSample()
	}
	// Sample 10% of traces in production
	return trace.ParentBased(trace.TraceIDRatioBased(0.1))
}

// Shutdown gracefully shuts down the tracing provider
func (tp *TracingProvider) Shutdown(ctx context.Context) error {
	if tp.provider == nil {
		return nil
	}

	log.Println("Shutting down tracing provider...")
	return tp.provider.Shutdown(ctx)
}

// GetTracer returns a tracer for the given name
func (tp *TracingProvider) GetTracer(name string) oteltrace.Tracer {
	if tp.provider == nil {
		return otel.Tracer(name) // Returns a no-op tracer
	}
	return tp.provider.Tracer(name)
}

// Health returns the health status of the tracing provider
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
