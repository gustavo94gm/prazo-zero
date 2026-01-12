package main

import (
	"context"
	"log"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"persons/internal/config"
	"persons/internal/database"
	"persons/internal/handlers"
	"persons/internal/middleware"
	"persons/internal/repositories"
	"persons/internal/services"
	"persons/internal/telemetry"

	"github.com/gin-gonic/gin"
	"github.com/prometheus/client_golang/prometheus/promhttp"
	"go.opentelemetry.io/contrib/instrumentation/github.com/gin-gonic/gin/otelgin"
	"go.uber.org/zap"
	"golang.org/x/time/rate"
)

func main() {
	cfg, err := config.LoadConfig(".")
	if err != nil {
		log.Fatalf("could not load config: %v", err)
	}

	if err := cfg.Validate(); err != nil {
		log.Fatalf("invalid configuration: %v", err)
	}

	logger, _ := zap.NewProduction()
	defer logger.Sync()

	tp, err := telemetry.InitTracer(&cfg, logger)
	if err != nil {
		logger.Fatal("could not initialize tracer", zap.Error(err))
	}
	defer func() {
		if err := tp.Shutdown(context.Background()); err != nil {
			logger.Error("error shutting down tracer provider", zap.Error(err))
		}
	}()

	db, err := database.NewClient(cfg, logger)
	if err != nil {
		logger.Fatal("could not connect to database", zap.Error(err))
	}

	preferencesRepo := repositories.NewGormUserPreferencesRepository(db)
	jwtService := services.NewJWTService(&cfg, logger)
	preferencesService := services.NewUserPreferencesService(preferencesRepo, logger)

	preferencesHandler := handlers.NewUserPreferencesHandler(preferencesService, logger)

	generalRateLimiter := middleware.NewRateLimiter(rate.Every(time.Second), 10)

	r := gin.New()
	r.Use(middleware.PrometheusMiddleware())
	r.Use(otelgin.Middleware("persons-service-tracer"))
	r.Use(middleware.LoggingMiddleware(logger))
	r.Use(gin.Recovery())
	r.Use(middleware.CORSMiddleware())

	r.GET("/health", handlers.HealthCheck)
	r.GET("/metrics", gin.WrapH(promhttp.Handler()))

	api := r.Group("/api")
	v1 := api.Group("/v1")

	preferences := v1.Group("/users/:userId/preferences")
	preferences.Use(middleware.AuthMiddleware(jwtService))
	preferences.Use(generalRateLimiter.Middleware())
	{
		preferences.GET("", preferencesHandler.GetUserPreferences)
		preferences.POST("", preferencesHandler.CreateUserPreferences)
		preferences.PUT("", preferencesHandler.UpdateUserPreferences)
	}

	ctx, stop := signal.NotifyContext(
		context.Background(),
		os.Interrupt,
		syscall.SIGTERM,
		syscall.SIGINT,
	)
	defer stop()

	srv := &http.Server{
		Addr:         ":" + cfg.Port,
		Handler:      r,
		ReadTimeout:  15 * time.Second,
		WriteTimeout: 15 * time.Second,
		IdleTimeout:  60 * time.Second,
	}

	go func() {
		logger.Info("starting server", zap.String("port", cfg.Port))
		if err := srv.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			logger.Fatal("server failed to start", zap.Error(err))
		}
	}()

	<-ctx.Done()
	logger.Info("shutdown signal received, starting graceful shutdown...")

	shutdownCtx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()

	if err := srv.Shutdown(shutdownCtx); err != nil {
		logger.Error("server forced to shutdown", zap.Error(err))
	}

	sqlDB, err := db.DB()
	if err == nil {
		if err := sqlDB.Close(); err != nil {
			logger.Error("error closing database", zap.Error(err))
		} else {
			logger.Info("database connection closed successfully")
		}
	}

	logger.Info("server stopped gracefully")
}
