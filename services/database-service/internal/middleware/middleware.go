package middleware

import (
	"fmt"
	"log"
	"net/http"
	"strings"

	"database-service/internal/config"
	"database-service/pkg/types"
)

func AuthMiddleware(cfg *config.Config) func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			if r.URL.Path == "/health" || r.URL.Path == "/" {
				next.ServeHTTP(w, r)
				return
			}

			authHeader := r.Header.Get("Authorization")
			if authHeader == "" {
				writeErrorResponse(w, "Missing Authorization header", http.StatusUnauthorized)
				return
			}

			parts := strings.SplitN(authHeader, " ", 2)
			if len(parts) != 2 {
				writeErrorResponse(w, "Invalid Authorization header format", http.StatusUnauthorized)
				return
			}

			scheme := strings.ToLower(parts[0])
			token := parts[1]

			if scheme != "bearer" && scheme != "apikey" {
				writeErrorResponse(w, "Unsupported authorization scheme", http.StatusUnauthorized)
				return
			}

			if token != cfg.APIKey {
				writeErrorResponse(w, "Invalid API key", http.StatusUnauthorized)
				return
			}

			next.ServeHTTP(w, r)
		})
	}
}

func CORSMiddleware() func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			w.Header().Set("Access-Control-Allow-Origin", "*")
			w.Header().Set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
			w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")
			w.Header().Set("Access-Control-Max-Age", "86400")

			if r.Method == "OPTIONS" {
				w.WriteHeader(http.StatusOK)
				return
			}

			next.ServeHTTP(w, r)
		})
	}
}

func LoggingMiddleware() func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			wrapper := &responseWrapper{
				ResponseWriter: w,
				statusCode:     http.StatusOK,
			}

			log.Printf("%s %s %s", r.Method, r.URL.Path, r.RemoteAddr)

			next.ServeHTTP(wrapper, r)

			log.Printf("%s %s %s - %d", r.Method, r.URL.Path, r.RemoteAddr, wrapper.statusCode)
		})
	}
}

func ContentTypeMiddleware() func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			w.Header().Set("Content-Type", "application/json")
			next.ServeHTTP(w, r)
		})
	}
}

type responseWrapper struct {
	http.ResponseWriter
	statusCode int
}

func (rw *responseWrapper) WriteHeader(code int) {
	rw.statusCode = code
	rw.ResponseWriter.WriteHeader(code)
}

func writeErrorResponse(w http.ResponseWriter, message string, statusCode int) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(statusCode)
	
	errorResp := types.ErrorResponse{
		Error:   message,
		Code:    statusCode,
		Message: message,
	}
	
	jsonResp := fmt.Sprintf(`{"error":"%s","code":%d,"message":"%s"}`, 
		errorResp.Error, errorResp.Code, errorResp.Message)
	w.Write([]byte(jsonResp))
}
