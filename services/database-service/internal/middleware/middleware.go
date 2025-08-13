package middleware

import (
	"fmt"
	"log"
	"net/http"
	"strings"

	"database-service/internal/config"
	"database-service/pkg/types"
)

// AuthMiddleware validates API key authentication
func AuthMiddleware(cfg *config.Config) func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			// Skip authentication for health check endpoint
			if r.URL.Path == "/health" || r.URL.Path == "/" {
				next.ServeHTTP(w, r)
				return
			}

			// Extract API key from Authorization header
			authHeader := r.Header.Get("Authorization")
			if authHeader == "" {
				writeErrorResponse(w, "Missing Authorization header", http.StatusUnauthorized)
				return
			}

			// Expected format: "Bearer <api-key>" or "ApiKey <api-key>"
			parts := strings.SplitN(authHeader, " ", 2)
			if len(parts) != 2 {
				writeErrorResponse(w, "Invalid Authorization header format", http.StatusUnauthorized)
				return
			}

			scheme := strings.ToLower(parts[0])
			token := parts[1]

			// Validate scheme
			if scheme != "bearer" && scheme != "apikey" {
				writeErrorResponse(w, "Unsupported authorization scheme", http.StatusUnauthorized)
				return
			}

			// Validate API key
			if token != cfg.APIKey {
				writeErrorResponse(w, "Invalid API key", http.StatusUnauthorized)
				return
			}

			// API key is valid, proceed to next handler
			next.ServeHTTP(w, r)
		})
	}
}

// CORSMiddleware handles CORS headers
func CORSMiddleware() func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			// Set CORS headers
			w.Header().Set("Access-Control-Allow-Origin", "*")
			w.Header().Set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
			w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")
			w.Header().Set("Access-Control-Max-Age", "86400")

			// Handle preflight requests
			if r.Method == "OPTIONS" {
				w.WriteHeader(http.StatusOK)
				return
			}

			next.ServeHTTP(w, r)
		})
	}
}

// LoggingMiddleware logs HTTP requests
func LoggingMiddleware() func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			// Create a wrapper to capture response status
			wrapper := &responseWrapper{
				ResponseWriter: w,
				statusCode:     http.StatusOK,
			}

			// Log request
			log.Printf("%s %s %s", r.Method, r.URL.Path, r.RemoteAddr)

			next.ServeHTTP(wrapper, r)

			// Log response
			log.Printf("%s %s %s - %d", r.Method, r.URL.Path, r.RemoteAddr, wrapper.statusCode)
		})
	}
}

// ContentTypeMiddleware sets JSON content type for API responses
func ContentTypeMiddleware() func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			w.Header().Set("Content-Type", "application/json")
			next.ServeHTTP(w, r)
		})
	}
}

// responseWrapper wraps http.ResponseWriter to capture status code
type responseWrapper struct {
	http.ResponseWriter
	statusCode int
}

func (rw *responseWrapper) WriteHeader(code int) {
	rw.statusCode = code
	rw.ResponseWriter.WriteHeader(code)
}

// writeErrorResponse writes a standardized error response
func writeErrorResponse(w http.ResponseWriter, message string, statusCode int) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(statusCode)
	
	errorResp := types.ErrorResponse{
		Error:   message,
		Code:    statusCode,
		Message: message,
	}
	
	// Simple JSON encoding without external dependencies
	jsonResp := fmt.Sprintf(`{"error":"%s","code":%d,"message":"%s"}`, 
		errorResp.Error, errorResp.Code, errorResp.Message)
	w.Write([]byte(jsonResp))
}
