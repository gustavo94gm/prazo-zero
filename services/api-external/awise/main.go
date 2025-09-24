package main

import (
	"context"
	"encoding/json"
	"fmt"
	"io"
	"log"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"api-external/internal/config"
	"api-external/internal/middleware"
	"api-external/internal/telemetry"

	"github.com/gorilla/mux"
	"github.com/rs/cors"
	"go.opentelemetry.io/contrib/instrumentation/github.com/gorilla/mux/otelmux"
	"go.uber.org/zap"
)

// Product represents the product structure from awise API
type Product struct {
	Type          string                 `json:"type"`
	ID            string                 `json:"id"`
	Attributes    map[string]interface{} `json:"attributes"`
	Links         map[string]interface{} `json:"links"`
	Relationships map[string]interface{} `json:"relationships"`
}

// AwiseResponse represents the response structure from awise API
type AwiseResponse struct {
	Jsonapi struct {
		Version string `json:"version"`
	} `json:"jsonapi"`
	Meta struct {
		Version string `json:"version"`
		Page    struct {
			Size   int `json:"size"`
			Number int `json:"number"`
			Total  int `json:"total"`
		} `json:"page"`
	} `json:"meta"`
	Links struct {
		Self string `json:"self"`
	} `json:"links"`
	Data []Product `json:"data"`
	Included []interface{} `json:"included"`
}

// Response represents the standardized response structure
type Response struct {
	Success bool        `json:"success"`
	Data    interface{} `json:"data"`
	Message string      `json:"message,omitempty"`
}

func getAwiseProducts(w http.ResponseWriter, r *http.Request) {
	cfg, err := config.LoadConfig(".")
	if err != nil {
		log.Printf("Error loading config: %v", err)
		http.Error(w, "Error loading configuration", http.StatusInternalServerError)
		return
	}
	
	authToken := cfg.AwiseAuthToken
	branch := cfg.AwiseBranch
	company := cfg.AwiseCompany

	url := "https://api.useawise.com/products"
	
	client := &http.Client{
		Timeout: 30 * time.Second,
	}
	
	req, err := http.NewRequest("GET", url, nil)
	if err != nil {
		log.Printf("Error creating request: %v", err)
		http.Error(w, "Error creating request", http.StatusInternalServerError)
		return
	}

	req.Header.Add("Authorization", fmt.Sprintf("Bearer %s", authToken))
	req.Header.Add("X-Branch", branch)
	req.Header.Add("X-Company", company)

	resp, err := client.Do(req)
	if err != nil {
		log.Printf("Error making request: %v", err)
		http.Error(w, "Error making request to awise API", http.StatusInternalServerError)
		return
	}
	defer resp.Body.Close()

	body, err := io.ReadAll(resp.Body)
	if err != nil {
		log.Printf("Error reading response: %v", err)
		http.Error(w, "Error reading response from awise API", http.StatusInternalServerError)
		return
	}

	if resp.StatusCode != http.StatusOK {
		log.Printf("Awise API returned status code: %d, body: %s", resp.StatusCode, string(body))
		http.Error(w, fmt.Sprintf("Awise API returned error: %d", resp.StatusCode), resp.StatusCode)
		return
	}

	var awiseResp AwiseResponse
	err = json.Unmarshal(body, &awiseResp)
	if err != nil {
		log.Printf("Error parsing response: %v", err)
		http.Error(w, "Error parsing response from awise API", http.StatusInternalServerError)
		return
	}

	response := Response{
		Success: true,
		Data:    awiseResp,
	}

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)
	json.NewEncoder(w).Encode(response)
}

func healthCheck(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)
	json.NewEncoder(w).Encode(map[string]string{
		"status": "healthy",
		"service": "awise-api-external",
	})
}

func main() {
	cfg, err := config.LoadConfig(".")
	if err != nil {
		log.Fatalf("Could not load config: %v", err)
	}

	logger, _ := zap.NewProduction()
	defer logger.Sync()

	tp, err := telemetry.InitTracer(&cfg)
	if err != nil {
		logger.Fatal("Could not initialize tracer", zap.Error(err))
	}
	defer func() {
		if err := tp.Shutdown(context.Background()); err != nil {
			logger.Error("Error shutting down tracer provider", zap.Error(err))
		}
	}()

	r := mux.NewRouter()

	r.Use(otelmux.Middleware("awise-service"))

	r.Use(middleware.LoggingMiddleware(logger))

	r.HandleFunc("/health", healthCheck).Methods("GET")
	r.HandleFunc("/api/awise/products", getAwiseProducts).Methods("GET")

	c := cors.New(cors.Options{
		AllowedOrigins: []string{"*"},
		AllowedMethods: []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
		AllowedHeaders: []string{"*"},
	})
	
	handler := c.Handler(r)

	server := &http.Server{
		Addr:         fmt.Sprintf("%s:%s", cfg.Host, cfg.Port),
		Handler:      handler,
		ReadTimeout:  cfg.ServerReadTimeout,
		WriteTimeout: cfg.ServerWriteTimeout,
		IdleTimeout:  cfg.ServerIdleTimeout,
	}

	stop := make(chan os.Signal, 1)
	signal.Notify(stop, syscall.SIGINT, syscall.SIGTERM)

	go func() {
		logger.Info("Starting server", zap.String("addr", server.Addr))
		if err := server.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			logger.Fatal("Server failed to start", zap.Error(err))
		}
	}()

	<-stop

	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	if err := server.Shutdown(ctx); err != nil {
		logger.Fatal("Server forced to shutdown", zap.Error(err))
	}

	logger.Info("Server exiting")
}