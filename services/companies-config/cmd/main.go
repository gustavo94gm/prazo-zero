package main

import (
	"context"
	"log"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"companies-config/internal/config"
	"companies-config/internal/database"
	"companies-config/internal/handlers"
	"companies-config/internal/middleware"
	"companies-config/internal/repositories"
	"companies-config/internal/services"
	"companies-config/internal/telemetry"

	"github.com/gin-gonic/gin"
	"github.com/prometheus/client_golang/prometheus/promhttp"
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

	// Repositories
	companyRepo := repositories.NewGormCompanyRepository(db)
	memberRepo := repositories.NewGormMemberRepository(db)
	inviteRepo := repositories.NewGormInviteRepository(db)

	// Services
	jwtService := services.NewJWTService(&cfg)
	companyService := services.NewCompanyService(companyRepo, memberRepo, &cfg, logger)
	memberService := services.NewMemberService(memberRepo, companyRepo, logger)
	inviteService := services.NewInviteService(inviteRepo, memberRepo, companyRepo, &cfg, logger)

	// Handlers
	companyHandler := handlers.NewCompanyHandler(companyService, logger)
	memberHandler := handlers.NewMemberHandler(memberService, logger)
	inviteHandler := handlers.NewInviteHandler(inviteService, companyRepo, memberRepo, logger)

	r := gin.New()
	r.Use(middleware.PrometheusMiddleware())
	r.Use(otelgin.Middleware("companies-service-tracer"))
	r.Use(middleware.LoggingMiddleware(logger))
	r.Use(gin.Recovery())
	r.Use(middleware.CORSMiddleware())

	r.GET("/health", handlers.HealthCheck)
	r.GET("/metrics", gin.WrapH(promhttp.Handler()))

	api := r.Group("/api")
	{
		companies := api.Group("/companies")
		companies.Use(middleware.AuthMiddleware(jwtService))
		{
			companies.POST("", companyHandler.CreateCompany)
			companies.GET("/me", companyHandler.GetUserCompanies)
			companies.GET("/:id", companyHandler.GetCompany)
			companies.PUT("/:id", companyHandler.UpdateCompany)
			companies.DELETE("/:id", companyHandler.DeleteCompany)

			// Members
			companies.GET("/:id/members", memberHandler.ListMembers)
			companies.POST("/:id/members", memberHandler.AddMember)
			companies.PUT("/:id/members/:member_id", memberHandler.UpdateMember)
			companies.DELETE("/:id/members/:member_id", memberHandler.RemoveMember)

			// Invites
			companies.POST("/:id/invites", inviteHandler.CreateInvite)
			companies.GET("/:id/invites", inviteHandler.ListInvites)
			companies.DELETE("/:id/invites/:invite_id", inviteHandler.RevokeInvite)
		}

		invites := api.Group("/invites")
		invites.Use(middleware.AuthMiddleware(jwtService))
		{
			invites.POST("/:token/accept", inviteHandler.AcceptInvite)
			invites.GET("/mine", inviteHandler.ListMyInvites)
			invites.POST("/id/:invite_id/accept", inviteHandler.AcceptInviteByID)
			invites.POST("/id/:invite_id/decline", inviteHandler.DeclineInvite)
		}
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
