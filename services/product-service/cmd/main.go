package main

import (
	"context"
	"fmt"
	"log"
	"os"
	"os/signal"
	"syscall"
	"time"

	"product-service/internal/clients"
	"product-service/internal/config"
	"product-service/internal/handlers"
	"product-service/internal/repository"
	"product-service/internal/services"

	"go.uber.org/zap"
)

func main() {
	logger, _ := zap.NewProduction()
	defer logger.Sync()

	cfg, err := config.LoadConfig()
	if err != nil {
		logger.Fatal("Failed to load config", zap.Error(err))
	}

	logger.Info("Using JWT Secret", zap.String("secret", cfg.JWTSecret))

	dbClient := clients.NewDatabaseClient(cfg)

	ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
	defer cancel()

	if !dbClient.IsHealthy(ctx) {
		logger.Fatal("Failed to connect to database service", zap.String("url", cfg.DatabaseServiceURL))
	}

	logger.Info("Successfully connected to database service", zap.String("url", cfg.DatabaseServiceURL))

	productRepo := repository.NewProductRepository(dbClient)
	productService := services.NewProductService(productRepo)

	server := handlers.NewServer(cfg, logger, productService, dbClient)

	port := os.Getenv("PORT")
	if port == "" {
		port = "3003"
	}

	addr := fmt.Sprintf(":%s", port)
	logger.Info("Starting product-service", zap.String("port", port))

	httpServer := server.Start(addr)
	logger.Info("Product service is running", zap.String("address", fmt.Sprintf("http://localhost%s", addr)))

	quit := make(chan os.Signal, 1)
	signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)

	<-quit
	logger.Info("Shutting down product service...")

	shutdownCtx, shutdownCancel := context.WithTimeout(context.Background(), 30*time.Second)
	defer shutdownCancel()

	if err := httpServer.Shutdown(shutdownCtx); err != nil {
		log.Fatalf("Server shutdown failed: %v", err)
	}

	log.Println("Product service stopped gracefully")
}
