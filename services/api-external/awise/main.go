package main

import (
	"bytes"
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

// RawProduct represents the raw structure from awise API
type RawProduct struct {
	ID                             string      `json:"id"`
	Name                           string      `json:"name"`
	Code                           string      `json:"code"`
	BarCode                        string      `json:"barCode"`
	Unit                           string      `json:"unit"`
	Price                          string      `json:"price"`
	Service                        bool        `json:"service"`
	ImagesUrl                      []string    `json:"imagesUrl"`
	NetWeight                      float64     `json:"netWeight"`
	GrossWeight                    float64     `json:"grossWeight"`
	Purpose                        string      `json:"purpose"`
	MetaProductId                  string      `json:"metaProductId"`
	Variations                     interface{} `json:"variations"`
	SendToEcommerce                bool        `json:"sendToEcommerce"`
	Company                        string      `json:"company"`
	CreatedDateTime                string      `json:"createdDateTime"`
	ChangedDateTime                string      `json:"changedDateTime"`
	SupplierReferences             []interface{} `json:"supplierReferences"`
	TotalImagesUrl                 int         `json:"totalImagesUrl"`
	Margin                         string      `json:"margin"`
	NuvemshopUnrecoverableSyncError bool       `json:"nuvemshopUnrecoverableSyncError"`
	HasAvailableStock              bool        `json:"hasAvailableStock"`
	IsBellowMinimumStock           bool        `json:"isBellowMinimumStock"`
	IsBelowOrMinimumStock          bool        `json:"isBelowOrMinimumStock"`
	IsAboveOrMaximumStock          bool        `json:"isAboveOrMaximumStock"`
	CurrentStock                   string      `json:"currentStock"`
	MaximumStock                   string      `json:"maximumStock"`
	MinimumStock                   string      `json:"minimumStock"`
	Brand                          string      `json:"brand"`
	HtmlDescription                string      `json:"htmlDescription"`
	MetaProductName                string      `json:"metaProductName"`
	QuantityInSaleIntents          string      `json:"quantityInSaleIntents"`
}

// Product represents the transformed product structure with attributes mapped to direct fields
type Product struct {
	ID                             string      `json:"id"`
	Name                           string      `json:"name"`
	Code                           string      `json:"code"`
	BarCode                        string      `json:"barCode"`
	Unit                           string      `json:"unit"`
	Price                          float64     `json:"price"`
	Service                        bool        `json:"service"`
	ImagesUrl                      []string    `json:"imagesUrl"`
	NetWeight                      float64     `json:"netWeight"`
	GrossWeight                    float64     `json:"grossWeight"`
	Purpose                        string      `json:"purpose"`
	MetaProductId                  string      `json:"metaProductId"`
	Variations                     interface{} `json:"variations"`
	SendToEcommerce                bool        `json:"sendToEcommerce"`
	Company                        string      `json:"company"`
	CreatedDateTime                string      `json:"createdDateTime"`
	ChangedDateTime                string      `json:"changedDateTime"`
	SupplierReferences             []interface{} `json:"supplierReferences"`
	TotalImagesUrl                 int         `json:"totalImagesUrl"`
	Margin                         float64     `json:"margin"`
	NuvemshopUnrecoverableSyncError bool       `json:"nuvemshopUnrecoverableSyncError"`
	HasAvailableStock              bool        `json:"hasAvailableStock"`
	IsBellowMinimumStock           bool        `json:"isBellowMinimumStock"`
	IsBelowOrMinimumStock          bool        `json:"isBelowOrMinimumStock"`
	IsAboveOrMaximumStock          bool        `json:"isAboveOrMaximumStock"`
	CurrentStock                   float64     `json:"currentStock"`
	MaximumStock                   float64     `json:"maximumStock"`
	MinimumStock                   float64     `json:"minimumStock"`
	Brand                          string      `json:"brand"`
	HtmlDescription                string      `json:"htmlDescription"`
	MetaProductName                string      `json:"metaProductName"`
	QuantityInSaleIntents          float64     `json:"quantityInSaleIntents"`
}

// AwiseResponseNew represents the new response structure from awise API
type AwiseResponseNew struct {
	Data  []RawProduct `json:"data"`
	Total int          `json:"total"`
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
	
	userEmail := r.URL.Query().Get("email")
	if userEmail == "" {
		log.Printf("Error: User email not provided")
		http.Error(w, "User email is required", http.StatusBadRequest)
		return
	}

	credentials, ok := cfg.UserCredentialsMap[userEmail]
	if !ok {
		log.Printf("Warning: No credentials found for user email: %s, using OLIVEIRA default", userEmail)
		credentials, ok = cfg.UserCredentialsMap["gustavooliveira@prazozero.com.br"]
		if !ok {
			log.Printf("Error: Fallback credentials not found for: %s", "gustavooliveira@prazozero.com.br")
			http.Error(w, "No credentials configured", http.StatusInternalServerError)
			return
		}
	}

	authToken := credentials.AuthToken
	branch := credentials.Branch
	company := credentials.Company

	maskedToken := ""
	if len(authToken) > 8 {
		maskedToken = authToken[:4] + "..." + authToken[len(authToken)-4:]
	} else if authToken != "" {
		maskedToken = "****"
	} else {
		maskedToken = "<EMPTY>"
	}
	
	log.Printf("[Awise Config] User: %s, Token: %s, Branch: %s, Company: %s", 
		userEmail,
		maskedToken, 
		func() string { if branch == "" { return "<EMPTY>" }; return branch }(),
		func() string { if company == "" { return "<EMPTY>" }; return company }())

	url := "https://api.useawise.com/products/list"
	
	client := &http.Client{
		Timeout: 30 * time.Second,
	}
	
	requestBody := make(map[string]interface{})
	
	jsonData, err := json.Marshal(requestBody)
	if err != nil {
		log.Printf("Error marshaling request body: %v", err)
		http.Error(w, "Error preparing request to awise API", http.StatusInternalServerError)
		return
	}
	
	req, err := http.NewRequest("POST", url, bytes.NewBuffer(jsonData))
	if err != nil {
		log.Printf("Error creating request: %v", err)
		http.Error(w, "Error creating request", http.StatusInternalServerError)
		return
	}

	req.Header.Add("Authorization", fmt.Sprintf("Bearer %s", authToken))
	req.Header.Add("X-Branch", branch)
	req.Header.Add("X-Company", company)
	req.Header.Add("Content-Type", "application/json")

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
		
		if resp.StatusCode == http.StatusUnauthorized {
			log.Printf("[DEBUG 401] Headers sent - Authorization: Bearer %s..., X-Branch: %s, X-Company: %s",
				func() string { 
					if len(authToken) > 8 { 
						return authToken[:8] 
					} else if authToken != "" { 
						return "****" 
					}
					return "<EMPTY>" 
				}(),
				branch,
				company)
		}
		
		http.Error(w, fmt.Sprintf("Awise API returned error: %d", resp.StatusCode), resp.StatusCode)
		return
	}

	var awiseResp AwiseResponseNew
	err = json.Unmarshal(body, &awiseResp)
	if err != nil {
		log.Printf("Error parsing response: %v", err)
		http.Error(w, "Error parsing response from awise API", http.StatusInternalServerError)
		return
	}

	transformedProducts := make([]Product, len(awiseResp.Data))
	for i, rawProduct := range awiseResp.Data {
		transformedProducts[i] = transformProduct(rawProduct)
	}

	response := Response{
		Success: true,
		Data:    transformedProducts,
	}

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)
	json.NewEncoder(w).Encode(response)
}

func transformProduct(raw RawProduct) Product {
	product := Product{
		ID:                             raw.ID,
		Name:                           raw.Name,
		Code:                           raw.Code,
		BarCode:                        raw.BarCode,
		Unit:                           raw.Unit,
		Service:                        raw.Service,
		ImagesUrl:                      raw.ImagesUrl,
		NetWeight:                      raw.NetWeight,
		GrossWeight:                    raw.GrossWeight,
		Purpose:                        raw.Purpose,
		MetaProductId:                  raw.MetaProductId,
		Variations:                     raw.Variations,
		SendToEcommerce:                raw.SendToEcommerce,
		Company:                        raw.Company,
		CreatedDateTime:                raw.CreatedDateTime,
		ChangedDateTime:                raw.ChangedDateTime,
		SupplierReferences:             raw.SupplierReferences,
		TotalImagesUrl:                 raw.TotalImagesUrl,
		NuvemshopUnrecoverableSyncError: raw.NuvemshopUnrecoverableSyncError,
		HasAvailableStock:              raw.HasAvailableStock,
		IsBellowMinimumStock:           raw.IsBellowMinimumStock,
	IsBelowOrMinimumStock:          raw.IsBelowOrMinimumStock,
		IsAboveOrMaximumStock:          raw.IsAboveOrMaximumStock,
		Brand:                          raw.Brand,
		HtmlDescription:                raw.HtmlDescription,
		MetaProductName:                raw.MetaProductName,
	}

	price, err := parseFloat64(raw.Price)
	if err == nil {
		product.Price = price
	}

	margin, err := parseFloat64(raw.Margin)
	if err == nil {
		product.Margin = margin
	}

	currentStock, err := parseFloat64(raw.CurrentStock)
	if err == nil {
		product.CurrentStock = currentStock
	}

	maximumStock, err := parseFloat64(raw.MaximumStock)
	if err == nil {
		product.MaximumStock = maximumStock
	}

	minimumStock, err := parseFloat64(raw.MinimumStock)
	if err == nil {
		product.MinimumStock = minimumStock
	}

	quantityInSaleIntents, err := parseFloat64(raw.QuantityInSaleIntents)
	if err == nil {
		product.QuantityInSaleIntents = quantityInSaleIntents
	}

	return product
}

func parseFloat64(s string) (float64, error) {
	var f float64
	_, err := fmt.Sscanf(s, "%f", &f)
	return f, err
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
	log.Printf("[ENV DEBUG] Raw environment variables:")
	log.Printf("  AWISE_AUTH_TOKEN: %s", func() string {
		val := os.Getenv("AWISE_AUTH_TOKEN")
		if val == "" {
			return "<NOT SET>"
		}
		if len(val) > 8 {
			return val[:4] + "..." + val[len(val)-4:]
		}
		return "****"
	}())
	log.Printf("  AWISE_BRANCH: %s", func() string {
		val := os.Getenv("AWISE_BRANCH")
		if val == "" {
			return "<NOT SET>"
		}
		return val
	}())
	log.Printf("  AWISE_COMPANY: %s", func() string {
		val := os.Getenv("AWISE_COMPANY")
		if val == "" {
			return "<NOT SET>"
		}
		return val
	}())

	cfg, err := config.LoadConfig(".")
	if err != nil {
		log.Fatalf("Could not load config: %v", err)
	}

	logger, _ := zap.NewProduction()
	defer logger.Sync()

	maskedToken := ""
	if len(cfg.AwiseAuthToken) > 8 {
		maskedToken = cfg.AwiseAuthToken[:4] + "..." + cfg.AwiseAuthToken[len(cfg.AwiseAuthToken)-4:]
	} else if cfg.AwiseAuthToken != "" {
		maskedToken = "****"
	} else {
		maskedToken = "<EMPTY>"
	}
	
	logger.Info("Awise configuration loaded",
		zap.String("token", maskedToken),
		zap.String("branch", func() string { if cfg.AwiseBranch == "" { return "<EMPTY>" }; return cfg.AwiseBranch }()),
		zap.String("company", func() string { if cfg.AwiseCompany == "" { return "<EMPTY>" }; return cfg.AwiseCompany }()))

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

	r.HandleFunc("/health", healthCheck).Methods("GET", "OPTIONS")
	r.HandleFunc("/api/awise/products", getAwiseProducts).Methods("GET", "OPTIONS")

	c := cors.New(cors.Options{
		AllowedOrigins: []string{
			"http://localhost:4000",
			"https://app.prazozero.com.br",
		},
		AllowedMethods: []string{"GET", "POST", "PUT", "DELETE", "OPTIONS", "HEAD", "PATCH"},
		AllowedHeaders: []string{
			"Accept",
			"Content-Type",
			"Content-Length",
			"Accept-Encoding",
			"X-CSRF-Token",
			"Authorization",
			"X-Requested-With",
			"X-Total-Count",
			"X-Request-ID",
		},
		ExposedHeaders: []string{
			"Content-Length",
			"Content-Type",
			"X-Total-Count",
			"X-Request-ID",
		},
		AllowCredentials: true,
		MaxAge:           300, // 5 minutes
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