package main

import (
	"context"
	"log"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/joho/godotenv"

	"database-service/internal/config"
	"database-service/internal/handlers"
	"database-service/internal/services"
	"database-service/internal/telemetry"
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
	tracingProvider, err := telemetry.NewTracingProvider(cfg)
	if err != nil {
		log.Fatalf("Failed to initialize tracing provider: %v", err)
	}
	defer func() {
		if tracingProvider != nil {
			ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
			defer cancel()
			if err := tracingProvider.Shutdown(ctx); err != nil {
				log.Printf("Failed to shutdown tracing provider: %v", err)
			}
		}
	}()

	// Initialize database connection pool
	dbService, err := services.NewDatabaseService(cfg)
	if err != nil {
		log.Fatalf("Failed to initialize database service: %v", err)
	}
	defer dbService.Close()

	// Initialize Redis service (for caching)
	redisService, err := services.NewRedisService(cfg)
	if err != nil {
		log.Fatalf("Failed to initialize Redis service: %v", err)
	}
	defer redisService.Close()

	// Initialize HTTP server with handlers
	server := handlers.NewServer(cfg, dbService, redisService, tracingProvider)

	// Start server
	log.Printf("Starting database service on %s:%s", cfg.Host, cfg.Port)
	if err := server.Start(); err != nil {
		log.Fatalf("Failed to start server: %v", err)
	}

	// Wait for interrupt signal to gracefully shutdown the server
	quit := make(chan os.Signal, 1)
	signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)
	<-quit

	log.Println("Shutting down server...")

	// Create context with timeout for graceful shutdown
	ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
	defer cancel()

	if err := server.Shutdown(ctx); err != nil {
		log.Printf("Server forced to shutdown: %v", err)
	}

	log.Println("Server exited")
}
