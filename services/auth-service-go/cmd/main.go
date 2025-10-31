package main

import (
	"log"

	"auth-service-go/internal/config"
	"auth-service-go/internal/database"
	"auth-service-go/internal/handlers"
	"auth-service-go/internal/middleware"
	"auth-service-go/internal/repositories"
	"auth-service-go/internal/services"
	"auth-service-go/internal/telemetry"
	"context"

	"github.com/gin-gonic/gin"
	"go.opentelemetry.io/contrib/instrumentation/github.com/gin-gonic/gin/otelgin"
	"go.uber.org/zap"
)

func main() {
	cfg, err := config.LoadConfig(".")
	if err != nil {
		log.Fatalf("could not load config: %v", err)
	}

	if err := cfg.Validate(); err != nil {
		log.Fatalf("invalid configuration: %v", err)
	}

	tp, err := telemetry.InitTracer(&cfg)
	if err != nil {
		log.Fatalf("could not initialize tracer: %v", err)
	}
	defer func() {
		if err := tp.Shutdown(context.Background()); err != nil {
			log.Printf("Error shutting down tracer provider: %v", err)
		}
	}()

	log.Printf("Auth Service - JWT authentication configured (secret length: %d chars)", len(cfg.JWTSecret))

	logger, _ := zap.NewProduction()
	defer logger.Sync()

	db, err := database.NewClient(cfg)
	if err != nil {
		logger.Fatal("could not connect to database", zap.Error(err))
	}

	userRepo := repositories.NewGormUserRepository(db)
	tokenRepo := repositories.NewGormAuthTokenRepository(db)
	refreshTokenRepo := repositories.NewGormRefreshTokenRepository(db)

	var emailService services.EmailService
	if cfg.ResendAPIKey != "" {
		emailService = services.NewResendEmailService(cfg)
		logger.Info("Using Resend email service for production email sending")
	} else {
		emailService = services.NewLogEmailService()
		logger.Info("Using log email service for development (emails will only appear in logs)")
	}
	
	jwtService := services.NewJWTService(cfg, userRepo, refreshTokenRepo)
	authService := services.NewAuthService(userRepo, tokenRepo, emailService)
	oauthService := services.NewGoogleOAuthService(cfg, userRepo)

	authHandler := handlers.NewAuthHandler(authService, jwtService, &cfg)
	oauthHandler := handlers.NewOAuthHandler(oauthService, jwtService)
	sessionHandler := handlers.NewSessionHandler(userRepo, jwtService)

	r := gin.New()
	r.Use(otelgin.Middleware("auth-service-tracer"))
	r.Use(middleware.LoggingMiddleware(logger))
	r.Use(gin.Recovery())
	r.Use(middleware.CORSMiddleware())

	r.GET("/health", handlers.HealthCheck)

	api := r.Group("/api")
	v1 := api.Group("/v1")
	
	auth := v1.Group("/auth")
	{
		auth.GET("/google/login", oauthHandler.GoogleLogin)
		auth.GET("/google/callback", oauthHandler.GoogleCallback)

		auth.POST("/check-email", authHandler.CheckEmail)

		auth.POST("/magic-link", authHandler.GenerateMagicLink)
		auth.GET("/magic-link/callback", authHandler.VerifyMagicLink)

		auth.POST("/otp/generate", authHandler.GenerateOTP)
		auth.POST("/otp/verify", authHandler.VerifyOTP)

		auth.POST("/refresh", authHandler.RefreshToken)
	}

	session := v1.Group("/session")
	session.Use(middleware.AuthMiddleware(jwtService))
	{
		session.GET("/me", sessionHandler.GetMe)
		session.POST("/activity", sessionHandler.UpdateActivity)
		session.POST("/logout", sessionHandler.Logout)
		session.GET("/preferences", sessionHandler.GetPreferences)
		session.PUT("/preferences", sessionHandler.UpdatePreferences)
	}

	logger.Info("Starting server on port " + cfg.Port)
	if err := r.Run(":" + cfg.Port); err != nil {
		logger.Fatal("failed to start server", zap.Error(err))
	}
}