package main

import (
	"context"
	"log"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"auth-service-go/internal/config"
	"auth-service-go/internal/database"
	"auth-service-go/internal/handlers"
	"auth-service-go/internal/middleware"
	"auth-service-go/internal/repositories"
	"auth-service-go/internal/services"
	"auth-service-go/internal/telemetry"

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

	logger.Info("JWT authentication configured",
		zap.Int("secret_length", len(cfg.JWTSecret)),
	)

	logger.Info("oauth_configuration_loaded",
		zap.Bool("client_id_present", cfg.GoogleOAuthClientID != ""),
		zap.Bool("client_secret_present", cfg.GoogleOAuthClientSecret != ""),
		zap.Bool("redirect_url_present", cfg.GoogleOAuthRedirectURL != ""),
		zap.Int("client_id_length", len(cfg.GoogleOAuthClientID)),
		zap.String("redirect_url", cfg.GoogleOAuthRedirectURL),
	)

	db, err := database.NewClient(cfg, logger)
	if err != nil {
		logger.Fatal("could not connect to database", zap.Error(err))
	}

	userRepo := repositories.NewGormUserRepository(db)
	tokenRepo := repositories.NewGormAuthTokenRepository(db)
	refreshTokenRepo := repositories.NewGormRefreshTokenRepository(db)

	var emailService services.EmailService
	if cfg.ResendAPIKey != "" {
		emailService = services.NewResendEmailService(cfg, logger)
		logger.Info("using Resend email service for production email sending")
	} else {
		emailService = services.NewLogEmailService(logger)
		logger.Info("using log email service for development (emails will only appear in logs)")
	}
	
	jwtService := services.NewJWTService(cfg, userRepo, refreshTokenRepo, logger)
	authService := services.NewAuthService(userRepo, tokenRepo, emailService, logger)
	oauthService := services.NewGoogleOAuthService(cfg, userRepo, logger)

	companySettingsRepo := repositories.NewGormCompanySettingsRepository(db)
	authHandler := handlers.NewAuthHandler(authService, jwtService, &cfg, companySettingsRepo, logger)
	oauthHandler := handlers.NewOAuthHandler(oauthService, jwtService, cfg.FrontendURL, companySettingsRepo, logger)
	sessionHandler := handlers.NewSessionHandler(userRepo, jwtService, &cfg, logger)

	authRateLimiter := middleware.NewRateLimiter(rate.Every(time.Minute), 5)     // 5 por minuto
	generalRateLimiter := middleware.NewRateLimiter(rate.Every(time.Second), 10) // 10 por segundo

	r := gin.New()
	r.Use(middleware.PrometheusMiddleware())
	r.Use(otelgin.Middleware("auth-service-tracer"))
	r.Use(middleware.LoggingMiddleware(logger))
	r.Use(gin.Recovery())
	r.Use(middleware.CORSMiddleware())

	r.GET("/health", handlers.HealthCheck)
	r.GET("/metrics", gin.WrapH(promhttp.Handler()))

	api := r.Group("/api")
	v1 := api.Group("/v1")
	
	auth := v1.Group("/auth")
	{
		auth.GET("/google/login", oauthHandler.GoogleLogin)
		auth.GET("/google/callback", oauthHandler.GoogleCallback)

		auth.GET("/logout", sessionHandler.Logout)

		auth.POST("/check-email", generalRateLimiter.Middleware(), authHandler.CheckEmail)

		auth.POST("/magic-link", authRateLimiter.Middleware(), authHandler.GenerateMagicLink)
		auth.GET("/magic-link/callback", authHandler.VerifyMagicLink)

		auth.POST("/otp/generate", authRateLimiter.Middleware(), authHandler.GenerateOTP)
		auth.POST("/otp/verify", authRateLimiter.Middleware(), authHandler.VerifyOTP)

		auth.POST("/refresh", generalRateLimiter.Middleware(), authHandler.RefreshToken)
	}

	session := v1.Group("/session")
	session.Use(middleware.AuthMiddleware(jwtService))
	{
		session.GET("/me", sessionHandler.GetMe)
		session.POST("/activity", sessionHandler.UpdateActivity)
		session.GET("/preferences", sessionHandler.GetPreferences)
		session.PUT("/preferences", sessionHandler.UpdatePreferences)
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
		logger.Info("Starting server", zap.String("port", cfg.Port))
		if err := srv.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			logger.Fatal("server failed to start", zap.Error(err))
		}
	}()

	<-ctx.Done()
	logger.Info("Shutdown signal received, starting graceful shutdown...")

	shutdownCtx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()

	if err := srv.Shutdown(shutdownCtx); err != nil {
		logger.Error("Server forced to shutdown", zap.Error(err))
	}

	sqlDB, err := db.DB()
	if err == nil {
		if err := sqlDB.Close(); err != nil {
			logger.Error("Error closing database", zap.Error(err))
		} else {
			logger.Info("Database connection closed successfully")
		}
	}

	logger.Info("Server stopped gracefully")
}