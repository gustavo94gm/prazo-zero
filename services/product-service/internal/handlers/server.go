package handlers

import (
	"context"
	"log"
	"net/http"
	"time"

	"product-service/internal/config"
	"product-service/internal/middleware"
	"product-service/internal/services"
	"product-service/pkg/types"

	"github.com/gin-gonic/gin"
	"go.opentelemetry.io/contrib/instrumentation/github.com/gin-gonic/gin/otelgin"
	"go.opentelemetry.io/otel/sdk/trace"
)

// Server represents the HTTP server
type Server struct {
	config          *config.Config
	router          *gin.Engine
	httpServer      *http.Server
	databaseService *services.DatabaseService
	tracingProvider *trace.TracerProvider
}

// NewServer creates a new HTTP server
func NewServer(cfg *config.Config, dbService *services.DatabaseService, tracingProvider *trace.TracerProvider) *Server {
	// Set Gin mode based on environment
	if cfg.IsProduction() {
		gin.SetMode(gin.ReleaseMode)
	}

	router := gin.New()

	// Global middleware
	router.Use(gin.Logger())
	router.Use(gin.Recovery())
	router.Use(middleware.CORSMiddleware())
	router.Use(middleware.JSONMiddleware())

	// OpenTelemetry middleware for tracing
	if cfg.EnableTracing && tracingProvider != nil {
		router.Use(otelgin.Middleware(cfg.ServiceName))
	}

	// Auth middleware (applied to all routes except health check)
	router.Use(middleware.AuthMiddleware(cfg))

	server := &Server{
		config:          cfg,
		router:          router,
		databaseService: dbService,
		tracingProvider: tracingProvider,
	}

	// Setup routes
	server.setupRoutes()

	// Create HTTP server
	server.httpServer = &http.Server{
		Addr:         cfg.Host + ":" + cfg.Port,
		Handler:      router,
		ReadTimeout:  15 * time.Second,
		WriteTimeout: 15 * time.Second,
		IdleTimeout:  60 * time.Second,
	}

	return server
}

// setupRoutes configures all the routes
func (s *Server) setupRoutes() {
	// Health check endpoint (no auth required)
	s.router.GET("/health", s.healthCheck)

	// API v1 routes
	v1 := s.router.Group("/api/v1")
	{
		// Product routes
		products := v1.Group("/products")
		{
			products.GET("", s.getProducts)           // GET /api/v1/products
			products.POST("", s.createProduct)        // POST /api/v1/products
			products.GET("/:id", s.getProduct)        // GET /api/v1/products/:id
			products.PUT("/:id", s.updateProduct)     // PUT /api/v1/products/:id
			products.DELETE("/:id", s.deleteProduct)  // DELETE /api/v1/products/:id
			products.GET("/search", s.searchProducts) // GET /api/v1/products/search?ean=...
		}
	}
}

// healthCheck handles health check requests
func (s *Server) healthCheck(c *gin.Context) {
	// Check database service health
	ctx, cancel := context.WithTimeout(c.Request.Context(), 5*time.Second)
	defer cancel()

	dbHealthy := true
	if err := s.databaseService.HealthCheck(ctx); err != nil {
		log.Printf("Database service health check failed: %v", err)
		dbHealthy = false
	}

	status := "healthy"
	httpStatus := http.StatusOK
	if !dbHealthy {
		status = "unhealthy"
		httpStatus = http.StatusServiceUnavailable
	}

	response := types.HealthCheckResponse{
		Status:    status,
		Service:   "product-service",
		Version:   "1.0.0",
		Timestamp: time.Now().UTC().Format(time.RFC3339),
	}

	c.JSON(httpStatus, response)
}

// Placeholder handlers for product operations (to be implemented in next tasks)
func (s *Server) getProducts(c *gin.Context) {
	c.JSON(http.StatusOK, types.SuccessResponse{
		Success: true,
		Data:    []types.Product{},
		Message: "Products endpoint - to be implemented",
	})
}

func (s *Server) createProduct(c *gin.Context) {
	c.JSON(http.StatusOK, types.SuccessResponse{
		Success: true,
		Message: "Create product endpoint - to be implemented",
	})
}

func (s *Server) getProduct(c *gin.Context) {
	id := c.Param("id")
	c.JSON(http.StatusOK, types.SuccessResponse{
		Success: true,
		Data:    map[string]string{"id": id},
		Message: "Get product endpoint - to be implemented",
	})
}

func (s *Server) updateProduct(c *gin.Context) {
	id := c.Param("id")
	c.JSON(http.StatusOK, types.SuccessResponse{
		Success: true,
		Data:    map[string]string{"id": id},
		Message: "Update product endpoint - to be implemented",
	})
}

func (s *Server) deleteProduct(c *gin.Context) {
	id := c.Param("id")
	c.JSON(http.StatusOK, types.SuccessResponse{
		Success: true,
		Data:    map[string]string{"id": id},
		Message: "Delete product endpoint - to be implemented",
	})
}

func (s *Server) searchProducts(c *gin.Context) {
	ean := c.Query("ean")
	c.JSON(http.StatusOK, types.SuccessResponse{
		Success: true,
		Data:    map[string]string{"ean": ean},
		Message: "Search products endpoint - to be implemented",
	})
}

// Start starts the HTTP server
func (s *Server) Start() error {
	log.Printf("Starting Product Service on %s", s.httpServer.Addr)
	return s.httpServer.ListenAndServe()
}

// Shutdown gracefully shuts down the HTTP server
func (s *Server) Shutdown(ctx context.Context) error {
	log.Println("Shutting down Product Service...")
	return s.httpServer.Shutdown(ctx)
}
