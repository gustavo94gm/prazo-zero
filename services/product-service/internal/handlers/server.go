package handlers

import (
	"context"
	"net/http"
	"time"

	"product-service/internal/clients"
	"product-service/internal/config"
	"product-service/internal/middleware"
	"product-service/internal/services"

	"github.com/gin-gonic/gin"
	"go.uber.org/zap"
)

type Server struct {
	gin            *gin.Engine
	logger         *zap.Logger
	productService *services.ProductService
	productHandler *ProductHandlers
	authMiddleware *middleware.AuthMiddleware
}

func NewServer(cfg *config.Config, logger *zap.Logger, productService *services.ProductService, dbClient *clients.DatabaseClient) *Server {
	server := &Server{
		logger:         logger,
		productService: productService,
		productHandler: NewProductHandlers(productService),
		authMiddleware: middleware.NewAuthMiddleware(cfg, dbClient),
	}

	server.setupRouter()

	return server
}

func (s *Server) setupRouter() {
	gin.SetMode(gin.ReleaseMode)

	s.gin = gin.New()

	s.gin.Use(middleware.CORSMiddleware())
	s.gin.Use(middleware.RequestID())
	s.gin.Use(middleware.LoggingMiddleware(s.logger))
	s.gin.Use(gin.Recovery())

	s.gin.GET("/health", s.healthCheck)
	s.gin.GET("/ready", s.readinessCheck)

	v1 := s.gin.Group("/api/v1")
	v1.Use(s.authMiddleware.AuthRequired())

	productRoutes := v1.Group("/products")
	{
		productRoutes.GET("", s.productHandler.GetProducts)
		productRoutes.POST("", s.productHandler.CreateProduct)
		productRoutes.GET("/search", s.productHandler.SearchProducts)
		productRoutes.GET("/low-stock", s.productHandler.GetLowStockProducts)
		productRoutes.GET("/ean/:ean", s.productHandler.GetProductByEAN)
		productRoutes.GET("/:id", s.productHandler.GetProduct)
		productRoutes.PUT("/:id", s.productHandler.UpdateProduct)
		productRoutes.DELETE("/:id", s.productHandler.DeleteProduct)
		productRoutes.GET("/:id/inventory", s.productHandler.GetProductInventories)
	}
}

func (s *Server) Start(addr string) *http.Server {
	srv := &http.Server{
		Addr:    addr,
		Handler: s.gin,
	}

	go func() {
		if err := srv.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			panic("Failed to start server: " + err.Error())
		}
	}()

	return srv
}

func (s *Server) Shutdown(ctx context.Context) error {
	if srv := s.getHTTPServer(); srv != nil {
		return srv.Shutdown(ctx)
	}
	return nil
}

func (s *Server) getHTTPServer() *http.Server {
	return nil
}

func (s *Server) healthCheck(c *gin.Context) {
	response := gin.H{
		"status":    "healthy",
		"service":   "product-service",
		"timestamp": time.Now().UTC(),
		"version":   "1.0.0",
	}
	c.JSON(http.StatusOK, response)
}

func (s *Server) readinessCheck(c *gin.Context) {
	ctx, cancel := context.WithTimeout(c.Request.Context(), 5*time.Second)
	defer cancel()

	if !s.productService.IsHealthy(ctx) {
		response := gin.H{
			"status":    "not ready",
			"service":   "product-service",
			"timestamp": time.Now().UTC(),
			"error":     "database service not available",
		}
		c.JSON(http.StatusServiceUnavailable, response)
		return
	}

	response := gin.H{
		"status":    "ready",
		"service":   "product-service",
		"timestamp": time.Now().UTC(),
		"version":   "1.0.0",
	}
	c.JSON(http.StatusOK, response)
}

func (s *Server) GetEngine() *gin.Engine {
	return s.gin
}