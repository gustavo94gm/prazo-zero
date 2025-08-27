package handlers

import (
	"context"
	"log"
	"net/http"
	"strconv"
	"time"

	"product-service/internal/config"
	"product-service/internal/middleware"
	"product-service/internal/models"
	"product-service/internal/services"
	"product-service/pkg/types"

	"github.com/gin-gonic/gin"
	"go.opentelemetry.io/contrib/instrumentation/github.com/gin-gonic/gin/otelgin"
	"go.opentelemetry.io/otel/sdk/trace"
)

type Server struct {
	config          *config.Config
	router          *gin.Engine
	httpServer      *http.Server
	databaseService *services.DatabaseService
	productModel    *models.ProductModel
	tracingProvider *trace.TracerProvider
}

func NewServer(cfg *config.Config, dbService *services.DatabaseService, tracingProvider *trace.TracerProvider) *Server {
	if cfg.IsProduction() {
		gin.SetMode(gin.ReleaseMode)
	}

	router := gin.New()

	router.Use(gin.Logger())
	router.Use(gin.Recovery())
	router.Use(middleware.CORSMiddleware())
	router.Use(middleware.JSONMiddleware())

	if cfg.EnableTracing && tracingProvider != nil {
		router.Use(otelgin.Middleware(cfg.ServiceName))
	}

	router.Use(middleware.AuthMiddleware(cfg))

	productModel := models.NewProductModel(dbService)

	server := &Server{
		config:          cfg,
		router:          router,
		databaseService: dbService,
		productModel:    productModel,
		tracingProvider: tracingProvider,
	}

	server.setupRoutes()

	server.httpServer = &http.Server{
		Addr:         cfg.Host + ":" + cfg.Port,
		Handler:      router,
		ReadTimeout:  15 * time.Second,
		WriteTimeout: 15 * time.Second,
		IdleTimeout:  60 * time.Second,
	}

	return server
}

func (s *Server) setupRoutes() {
	s.router.GET("/health", s.healthCheck)

	v1 := s.router.Group("/api/v1")
	{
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

func (s *Server) healthCheck(c *gin.Context) {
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

func (s *Server) getProducts(c *gin.Context) {
	page := 1
	limit := 20

	if pageStr := c.Query("page"); pageStr != "" {
		if p, err := strconv.Atoi(pageStr); err == nil && p > 0 {
			page = p
		}
	}

	if limitStr := c.Query("limit"); limitStr != "" {
		if l, err := strconv.Atoi(limitStr); err == nil && l > 0 && l <= 100 {
			limit = l
		}
	}

	offset := (page - 1) * limit

	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, types.ErrorResponse{
			Success: false,
			Error:   "User not authenticated",
		})
		return
	}

	userIDStr, ok := userID.(string)
	if !ok {
		c.JSON(http.StatusInternalServerError, types.ErrorResponse{
			Success: false,
			Error:   "Invalid user ID format",
		})
		return
	}

	products, total, err := s.productModel.GetProducts(c.Request.Context(), userIDStr, offset, limit)
	if err != nil {
		log.Printf("Error getting products: %v", err)
		c.JSON(http.StatusInternalServerError, types.ErrorResponse{
			Success: false,
			Error:   "Failed to retrieve products",
		})
		return
	}

	response := types.ProductsResponse{
		Products: make([]types.Product, len(products)),
		Total:    total,
		Page:     page,
		Limit:    limit,
	}

	for i, product := range products {
		response.Products[i] = *product
	}

	c.JSON(http.StatusOK, types.SuccessResponse{
		Success: true,
		Data:    response,
	})
}

func (s *Server) createProduct(c *gin.Context) {
	var req types.CreateProductRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, types.ErrorResponse{
			Success: false,
			Error:   "Invalid request format",
		})
		return
	}

	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, types.ErrorResponse{
			Success: false,
			Error:   "User not authenticated",
		})
		return
	}

	userIDStr, ok := userID.(string)
	if !ok {
		c.JSON(http.StatusInternalServerError, types.ErrorResponse{
			Success: false,
			Error:   "Invalid user ID format",
		})
		return
	}

	createdProduct, err := s.productModel.CreateProduct(c.Request.Context(), &req, userIDStr)
	if err != nil {
		log.Printf("Error creating product: %v", err)
		c.JSON(http.StatusInternalServerError, types.ErrorResponse{
			Success: false,
			Error:   "Failed to create product",
		})
		return
	}

	c.JSON(http.StatusCreated, types.SuccessResponse{
		Success: true,
		Data:    createdProduct,
		Message: "Product created successfully",
	})
}

func (s *Server) getProduct(c *gin.Context) {
	idStr := c.Param("id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, types.ErrorResponse{
			Success: false,
			Error:   "Invalid product ID",
		})
		return
	}

	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, types.ErrorResponse{
			Success: false,
			Error:   "User not authenticated",
		})
		return
	}

	userIDStr, ok := userID.(string)
	if !ok {
		c.JSON(http.StatusInternalServerError, types.ErrorResponse{
			Success: false,
			Error:   "Invalid user ID format",
		})
		return
	}

	product, err := s.productModel.GetProduct(c.Request.Context(), id, userIDStr)
	if err != nil {
		if err.Error() == "product not found" {
			c.JSON(http.StatusNotFound, types.ErrorResponse{
				Success: false,
				Error:   "Product not found",
			})
			return
		}
		log.Printf("Error getting product: %v", err)
		c.JSON(http.StatusInternalServerError, types.ErrorResponse{
			Success: false,
			Error:   "Failed to retrieve product",
		})
		return
	}

	c.JSON(http.StatusOK, types.SuccessResponse{
		Success: true,
		Data:    product,
	})
}

func (s *Server) updateProduct(c *gin.Context) {
	idStr := c.Param("id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, types.ErrorResponse{
			Success: false,
			Error:   "Invalid product ID",
		})
		return
	}

	var req types.UpdateProductRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, types.ErrorResponse{
			Success: false,
			Error:   "Invalid request format",
		})
		return
	}

	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, types.ErrorResponse{
			Success: false,
			Error:   "User not authenticated",
		})
		return
	}

	userIDStr, ok := userID.(string)
	if !ok {
		c.JSON(http.StatusInternalServerError, types.ErrorResponse{
			Success: false,
			Error:   "Invalid user ID format",
		})
		return
	}

	product, err := s.productModel.UpdateProduct(c.Request.Context(), id, &req, userIDStr)
	if err != nil {
		if err.Error() == "product not found or no permission to update" {
			c.JSON(http.StatusNotFound, types.ErrorResponse{
				Success: false,
				Error:   "Product not found",
			})
			return
		}
		log.Printf("Error updating product: %v", err)
		c.JSON(http.StatusInternalServerError, types.ErrorResponse{
			Success: false,
			Error:   "Failed to update product",
		})
		return
	}

	c.JSON(http.StatusOK, types.SuccessResponse{
		Success: true,
		Data:    product,
		Message: "Product updated successfully",
	})
}

func (s *Server) deleteProduct(c *gin.Context) {
	idStr := c.Param("id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, types.ErrorResponse{
			Success: false,
			Error:   "Invalid product ID",
		})
		return
	}

	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, types.ErrorResponse{
			Success: false,
			Error:   "User not authenticated",
		})
		return
	}

	userIDStr, ok := userID.(string)
	if !ok {
		c.JSON(http.StatusInternalServerError, types.ErrorResponse{
			Success: false,
			Error:   "Invalid user ID format",
		})
		return
	}

	err = s.productModel.DeleteProduct(c.Request.Context(), id, userIDStr)
	if err != nil {
		if err.Error() == "product not found or no permission to delete" {
			c.JSON(http.StatusNotFound, types.ErrorResponse{
				Success: false,
				Error:   "Product not found",
			})
			return
		}
		log.Printf("Error deleting product: %v", err)
		c.JSON(http.StatusInternalServerError, types.ErrorResponse{
			Success: false,
			Error:   "Failed to delete product",
		})
		return
	}

	c.JSON(http.StatusOK, types.SuccessResponse{
		Success: true,
		Message: "Product deleted successfully",
	})
}

func (s *Server) searchProducts(c *gin.Context) {
	ean := c.Query("ean")
	if ean == "" {
		c.JSON(http.StatusBadRequest, types.ErrorResponse{
			Success: false,
			Error:   "EAN parameter is required",
		})
		return
	}

	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, types.ErrorResponse{
			Success: false,
			Error:   "User not authenticated",
		})
		return
	}

	userIDStr, ok := userID.(string)
	if !ok {
		c.JSON(http.StatusInternalServerError, types.ErrorResponse{
			Success: false,
			Error:   "Invalid user ID format",
		})
		return
	}

	products, err := s.productModel.SearchProductsByEAN(c.Request.Context(), ean, userIDStr)
	if err != nil {
		log.Printf("Error searching products: %v", err)
		c.JSON(http.StatusInternalServerError, types.ErrorResponse{
			Success: false,
			Error:   "Failed to search products",
		})
		return
	}

	response := make([]types.Product, len(products))
	for i, product := range products {
		response[i] = *product
	}

	c.JSON(http.StatusOK, types.SuccessResponse{
		Success: true,
		Data:    response,
	})
}

func (s *Server) Start() error {
	log.Printf("Starting Product Service on %s", s.httpServer.Addr)
	return s.httpServer.ListenAndServe()
}

func (s *Server) Shutdown(ctx context.Context) error {
	log.Println("Shutting down Product Service...")
	return s.httpServer.Shutdown(ctx)
}
