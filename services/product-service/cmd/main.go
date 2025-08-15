package main

import (
	"context"
	"log"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/joho/godotenv"
	sdktrace "go.opentelemetry.io/otel/sdk/trace"

	"product-service/internal/config"
	"product-service/internal/handlers"
	"product-service/internal/services"
	"product-service/internal/telemetry"
)

func main() {
	// Load .env file if it exists (for local development)
	if err := godotenv.Load(); err != nil {
		log.Printf("No .env file found or error loading .env file: %v", err)
	}

	// Load configuration from environment variables
	cfg, err := config.LoadConfig()
	if err != nil {
		log.Fatalf("Failed to load configuration: %v", err)
	}

	// Initialize tracing provider (OpenTelemetry + Jaeger)
	var tp *sdktrace.TracerProvider
	if cfg.EnableTracing && cfg.JaegerEndpoint != "" {
		var err error
		tp, err = telemetry.InitProvider(cfg.ServiceName, cfg.JaegerEndpoint)
		if err != nil {
			log.Printf("Warning: Failed to initialize tracing provider: %v", err)
			log.Println("Product service will continue without tracing")
			tp = sdktrace.NewTracerProvider() // Use no-op provider
		} else {
			defer func() {
				if err := telemetry.Shutdown(tp); err != nil {
					log.Printf("Failed to shutdown tracing provider: %v", err)
				}
			}()
			log.Println("Tracing provider initialized successfully")
		}
	} else {
		log.Println("Tracing disabled or no Jaeger endpoint configured")
		tp = sdktrace.NewTracerProvider() // Use no-op provider
	}

	// Initialize database service client
	databaseService := services.NewDatabaseService(cfg)

	// Test database service connection
	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()
	if err := databaseService.HealthCheck(ctx); err != nil {
		log.Printf("Warning: Database service health check failed: %v", err)
		log.Println("Product service will continue but database operations may fail")
	} else {
		log.Println("Database service connection verified")
	}

	// Initialize HTTP server with handlers
	server := handlers.NewServer(cfg, databaseService, tp)

	// Start server in a goroutine
	go func() {
		log.Printf("Starting Product Service on %s:%s", cfg.Host, cfg.Port)
		if err := server.Start(); err != nil {
			log.Fatalf("Failed to start server: %v", err)
		}
	}()

	// Wait for interrupt signal to gracefully shutdown the server
	quit := make(chan os.Signal, 1)
	signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)
	<-quit

	log.Println("Shutting down Product Service...")

	// Create context with timeout for graceful shutdown
	ctx, cancel = context.WithTimeout(context.Background(), 30*time.Second)
	defer cancel()

	if err := server.Shutdown(ctx); err != nil {
		log.Printf("Server forced to shutdown: %v", err)
	}

	log.Println("Product Service exited")
}
