package handlers

import (
	"context"
	"encoding/json"
	"fmt"
	"log"
	"net/http"
	"time"

	"database-service/internal/config"
	"database-service/internal/middleware"
	"database-service/internal/services"
	"database-service/internal/telemetry"
	"database-service/pkg/types"
)

// Server represents the HTTP server
type Server struct {
	config          *config.Config
	dbService       *services.DatabaseService
	redisService    *services.RedisService
	tracingProvider *telemetry.TracingProvider
	server          *http.Server
	startTime       time.Time
}

// NewServer creates a new HTTP server
func NewServer(cfg *config.Config, dbService *services.DatabaseService, redisService *services.RedisService, tracingProvider *telemetry.TracingProvider) *Server {
	return &Server{
		config:          cfg,
		dbService:       dbService,
		redisService:    redisService,
		tracingProvider: tracingProvider,
		startTime:       time.Now(),
	}
}

// Start starts the HTTP server
func (s *Server) Start() error {
	mux := http.NewServeMux()

	// Register routes
	s.registerRoutes(mux)

	// Apply middleware
	handler := middleware.LoggingMiddleware()(mux)
	handler = middleware.CORSMiddleware()(handler)
	handler = middleware.ContentTypeMiddleware()(handler)
	handler = middleware.TracingMiddleware()(handler)
	handler = middleware.AuthMiddleware(s.config)(handler)

	s.server = &http.Server{
		Addr:         fmt.Sprintf("%s:%s", s.config.Host, s.config.Port),
		Handler:      handler,
		ReadTimeout:  30 * time.Second,
		WriteTimeout: 30 * time.Second,
		IdleTimeout:  60 * time.Second,
	}

	log.Printf("Server starting on %s", s.server.Addr)
	return s.server.ListenAndServe()
}

// Shutdown gracefully shuts down the server
func (s *Server) Shutdown(ctx context.Context) error {
	log.Println("Shutting down HTTP server...")
	return s.server.Shutdown(ctx)
}

// registerRoutes registers all HTTP routes
func (s *Server) registerRoutes(mux *http.ServeMux) {
	// Health check
	mux.HandleFunc("/", s.handleRoot)
	mux.HandleFunc("/health", s.handleHealth)

	// Database operations
	mux.HandleFunc("/query", s.handleQuery)
	mux.HandleFunc("/exec", s.handleExec)
	mux.HandleFunc("/transaction", s.handleTransaction)

	// Cache operations
	mux.HandleFunc("/cache/invalidate", s.handleCacheInvalidate)
	mux.HandleFunc("/cache/flush", s.handleCacheFlush)
}

// handleRoot returns basic service information
func (s *Server) handleRoot(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		s.writeError(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	response := map[string]interface{}{
		"service": "database-service",
		"version": "1.0.0",
		"status":  "running",
		"uptime":  time.Since(s.startTime).String(),
	}

	s.writeJSON(w, response)
}

// handleHealth returns detailed health status
func (s *Server) handleHealth(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		s.writeError(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	// Check database health
	dbHealth, poolStats, dbErr := s.dbService.Health(ctx)
	
	// Check Redis health
	redisHealth, redisErr := s.redisService.Health(ctx)

	// Determine overall status
	overallStatus := "healthy"
	checks := make(map[string]string)
	
	if dbErr != nil {
		overallStatus = "unhealthy"
		checks["database"] = fmt.Sprintf("error: %v", dbErr)
	} else {
		checks["database"] = "ok"
	}

	if redisErr != nil {
		checks["redis"] = fmt.Sprintf("error: %v", redisErr)
		// Redis errors don't make the service unhealthy since it's optional
	} else {
		checks["redis"] = "ok"
	}

	// Check tracing health
	tracingHealth := types.TracingHealth{
		Enabled: s.config.EnableTracing,
		Status:  "disabled",
	}
	if s.config.EnableTracing {
		if s.tracingProvider != nil {
			tracingHealth.Status = "healthy"
			tracingHealth.Endpoint = s.config.JaegerEndpoint
			checks["tracing"] = "ok"
		} else {
			tracingHealth.Status = "unhealthy"
			checks["tracing"] = "error: provider not initialized"
		}
	} else {
		checks["tracing"] = "disabled"
	}

	response := &types.HealthResponse{
		Status:    overallStatus,
		Timestamp: time.Now(),
		Database:  *dbHealth,
		Pool:      *poolStats,
		Tracing:   tracingHealth,
		Version:   "1.0.0",
		Uptime:    time.Since(s.startTime),
		Checks:    checks,
	}

	if redisHealth != nil {
		response.Redis = *redisHealth
	}

	statusCode := http.StatusOK
	if overallStatus == "unhealthy" {
		statusCode = http.StatusServiceUnavailable
	}

	w.WriteHeader(statusCode)
	s.writeJSON(w, response)
}

// handleQuery executes a SELECT query
func (s *Server) handleQuery(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		s.writeError(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	var req types.QueryRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		s.writeError(w, "Invalid JSON body", http.StatusBadRequest)
		return
	}

	if req.SQL == "" {
		s.writeError(w, "SQL query is required", http.StatusBadRequest)
		return
	}

	ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
	defer cancel()

	// Check cache first (for SELECT queries only)
	var response *types.QueryResponse
	var err error

	if s.isSelectQuery(req.SQL) {
		cacheKey := s.redisService.CacheKey(req.SQL, req.Args)
		cachedResult, cacheErr := s.redisService.GetCachedQuery(ctx, cacheKey)
		
		if cacheErr == nil && cachedResult != nil {
			// Cache hit
			s.writeJSON(w, cachedResult)
			return
		}
	}

	// Execute query
	response, err = s.dbService.Query(ctx, &req)
	if err != nil {
		log.Printf("Query execution error: %v", err)
		s.writeError(w, "Internal server error", http.StatusInternalServerError)
		return
	}

	// Cache the result if it's a SELECT query and successful
	if s.isSelectQuery(req.SQL) && response.Error == "" {
		cacheKey := s.redisService.CacheKey(req.SQL, req.Args)
		if err := s.redisService.CacheQuery(ctx, cacheKey, response); err != nil {
			log.Printf("Failed to cache query result: %v", err)
			// Don't fail the request due to cache error
		}
	}

	s.writeJSON(w, response)
}

// handleExec executes an INSERT, UPDATE, or DELETE statement
func (s *Server) handleExec(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		s.writeError(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	var req types.ExecRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		s.writeError(w, "Invalid JSON body", http.StatusBadRequest)
		return
	}

	if req.SQL == "" {
		s.writeError(w, "SQL statement is required", http.StatusBadRequest)
		return
	}

	ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
	defer cancel()

	response, err := s.dbService.Exec(ctx, &req)
	if err != nil {
		log.Printf("Exec execution error: %v", err)
		s.writeError(w, "Internal server error", http.StatusInternalServerError)
		return
	}

	// Invalidate related cache entries if the operation was successful
	if response.Error == "" {
		// Invalidate cache for any queries that might be affected
		if err := s.redisService.InvalidatePattern(ctx, "query:*"); err != nil {
			log.Printf("Failed to invalidate cache: %v", err)
		}
	}

	s.writeJSON(w, response)
}

// handleTransaction executes multiple statements in a transaction
func (s *Server) handleTransaction(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		s.writeError(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	var req types.TransactionRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		s.writeError(w, "Invalid JSON body", http.StatusBadRequest)
		return
	}

	if len(req.Statements) == 0 {
		s.writeError(w, "At least one statement is required", http.StatusBadRequest)
		return
	}

	ctx, cancel := context.WithTimeout(context.Background(), 60*time.Second)
	defer cancel()

	response, err := s.dbService.Transaction(ctx, &req)
	if err != nil {
		log.Printf("Transaction execution error: %v", err)
		s.writeError(w, "Internal server error", http.StatusInternalServerError)
		return
	}

	// Invalidate cache if transaction was successful
	if response.Error == "" {
		if err := s.redisService.InvalidatePattern(ctx, "query:*"); err != nil {
			log.Printf("Failed to invalidate cache: %v", err)
		}
	}

	s.writeJSON(w, response)
}

// handleCacheInvalidate invalidates cache entries matching a pattern
func (s *Server) handleCacheInvalidate(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		s.writeError(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	pattern := r.URL.Query().Get("pattern")
	if pattern == "" {
		pattern = "query:*" // Default pattern
	}

	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()

	if err := s.redisService.InvalidatePattern(ctx, pattern); err != nil {
		log.Printf("Cache invalidation error: %v", err)
		s.writeError(w, "Failed to invalidate cache", http.StatusInternalServerError)
		return
	}

	response := map[string]string{
		"status":  "success",
		"pattern": pattern,
		"message": "Cache invalidated successfully",
	}

	s.writeJSON(w, response)
}

// handleCacheFlush flushes all cache entries
func (s *Server) handleCacheFlush(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		s.writeError(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()

	if err := s.redisService.FlushAll(ctx); err != nil {
		log.Printf("Cache flush error: %v", err)
		s.writeError(w, "Failed to flush cache", http.StatusInternalServerError)
		return
	}

	response := map[string]string{
		"status":  "success",
		"message": "All cache flushed successfully",
	}

	s.writeJSON(w, response)
}

// isSelectQuery checks if a SQL statement is a SELECT query
func (s *Server) isSelectQuery(sql string) bool {
	trimmed := fmt.Sprintf("%.10s", sql)
	return len(trimmed) >= 6 && (trimmed[:6] == "SELECT" || trimmed[:6] == "select")
}

// writeJSON writes a JSON response
func (s *Server) writeJSON(w http.ResponseWriter, data interface{}) {
	w.Header().Set("Content-Type", "application/json")
	if err := json.NewEncoder(w).Encode(data); err != nil {
		log.Printf("Failed to encode JSON response: %v", err)
		http.Error(w, "Internal server error", http.StatusInternalServerError)
	}
}

// writeError writes an error response
func (s *Server) writeError(w http.ResponseWriter, message string, statusCode int) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(statusCode)
	
	errorResp := types.ErrorResponse{
		Error:   message,
		Code:    statusCode,
		Message: message,
	}
	
	json.NewEncoder(w).Encode(errorResp)
}
