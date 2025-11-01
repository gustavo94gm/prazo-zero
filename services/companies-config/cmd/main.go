package main

import (
	"context"
	"fmt"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"go.uber.org/zap"

	"persons-config/internal/config"
	"persons-config/internal/handlers"
	"persons-config/internal/logger"
	"persons-config/internal/repositories"
)

func main() {
	cfg, err := config.Load()
	if err != nil {
		fmt.Printf("Failed to load configuration: %v\n", err)
		os.Exit(1)
	}

	logger.InitLogger(cfg)
	logger.Info("Initializing persons-config service")

	logger.Info("Configuration loaded",
		zap.String("port", cfg.Port),
		zap.String("database_url", cfg.DatabaseURL),
		zap.String("log_level", cfg.LogLevel))

	dbClient, err := repositories.NewDatabaseClient(cfg)
	if err != nil {
		logger.Fatal("Failed to create database client", zap.Error(err))
	}
	defer dbClient.Close()

	server := handlers.NewServer(cfg, dbClient)

	go func() {
		logger.Info("Starting server", zap.String("port", cfg.Port))
		if err := server.Start(); err != nil && err != http.ErrServerClosed {
			logger.Error("Failed to start server", zap.Error(err))
			os.Exit(1)
		}
	}()

	quit := make(chan os.Signal, 1)
	signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)
	<-quit

	logger.Info("Shutting down server...")
	ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
	defer cancel()

	if err := server.Stop(ctx); err != nil {
		logger.Error("Failed to stop server", zap.Error(err))
		os.Exit(1)
	}

	fmt.Println("Server exited")
}