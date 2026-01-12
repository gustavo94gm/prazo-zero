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
	"strings"
	"syscall"
	"time"

	"api-external/internal/config"
	"api-external/internal/database"
	"api-external/internal/middleware"
	"api-external/internal/repository"
	"api-external/internal/telemetry"

	"github.com/gorilla/mux"
	"github.com/rs/cors"
	"go.opentelemetry.io/contrib/instrumentation/github.com/gorilla/mux/otelmux"
	"go.uber.org/zap"
	"gorm.io/gorm"
)

// Base URL for Awise API
const awiseBaseURL = "https://api.useawise.com"

// RawProduct represents the raw structure from awise API
type RawProduct struct {
	ID                              string        `json:"id"`
	Name                            string        `json:"name"`
	Code                            string        `json:"code"`
	BarCode                         string        `json:"barCode"`
	Unit                            string        `json:"unit"`
	Price                           string        `json:"price"`
	Service                         bool          `json:"service"`
	ImagesUrl                       []string      `json:"imagesUrl"`
	NetWeight                       float64       `json:"netWeight"`
	GrossWeight                     float64       `json:"grossWeight"`
	Purpose                         string        `json:"purpose"`
	Observation                     string        `json:"observation"`
	MetaProductId                   string        `json:"metaProductId"`
	Variations                      interface{}   `json:"variations"`
	SendToEcommerce                 bool          `json:"sendToEcommerce"`
	Company                         string        `json:"company"`
	CreatedDateTime                 string        `json:"createdDateTime"`
	ChangedDateTime                 string        `json:"changedDateTime"`
	SupplierReferences              []interface{} `json:"supplierReferences"`
	TotalImagesUrl                  int           `json:"totalImagesUrl"`
	Margin                          string        `json:"margin"`
	NuvemshopUnrecoverableSyncError bool          `json:"nuvemshopUnrecoverableSyncError"`
	HasAvailableStock               bool          `json:"hasAvailableStock"`
	IsBellowMinimumStock            bool          `json:"isBellowMinimumStock"`
	IsBelowOrMinimumStock           bool          `json:"isBelowOrMinimumStock"`
	IsAboveOrMaximumStock           bool          `json:"isAboveOrMaximumStock"`
	CurrentStock                    string        `json:"currentStock"`
	MaximumStock                    string        `json:"maximumStock"`
	MinimumStock                    string        `json:"minimumStock"`
	Brand                           string        `json:"brand"`
	HtmlDescription                 string        `json:"htmlDescription"`
	MetaProductName                 string        `json:"metaProductName"`
	QuantityInSaleIntents           string        `json:"quantityInSaleIntents"`
}

// Product represents the transformed product structure with attributes mapped to direct fields
type Product struct {
	ID                              string        `json:"id"`
	Name                            string        `json:"name"`
	Code                            string        `json:"code"`
	BarCode                         string        `json:"barCode"`
	Unit                            string        `json:"unit"`
	Price                           float64       `json:"price"`
	Service                         bool          `json:"service"`
	ImagesUrl                       []string      `json:"imagesUrl"`
	NetWeight                      float64     `json:"netWeight"`
	GrossWeight                    float64     `json:"grossWeight"`
	Purpose                        string      `json:"purpose"`
	Observation                    string      `json:"observation"`
	MetaProductId                  string      `json:"metaProductId"`
	Variations                     interface{} `json:"variations"`
	SendToEcommerce                 bool          `json:"sendToEcommerce"`
	Company                         string        `json:"company"`
	CreatedDateTime                 string        `json:"createdDateTime"`
	ChangedDateTime                 string        `json:"changedDateTime"`
	SupplierReferences              []interface{} `json:"supplierReferences"`
	TotalImagesUrl                  int           `json:"totalImagesUrl"`
	Margin                          float64       `json:"margin"`
	NuvemshopUnrecoverableSyncError bool          `json:"nuvemshopUnrecoverableSyncError"`
	HasAvailableStock               bool          `json:"hasAvailableStock"`
	IsBellowMinimumStock            bool          `json:"isBellowMinimumStock"`
	IsBelowOrMinimumStock           bool          `json:"isBelowOrMinimumStock"`
	IsAboveOrMaximumStock           bool          `json:"isAboveOrMaximumStock"`
	CurrentStock                    float64       `json:"currentStock"`
	MaximumStock                    float64       `json:"maximumStock"`
	MinimumStock                    float64       `json:"minimumStock"`
	Brand                           string        `json:"brand"`
	HtmlDescription                 string        `json:"htmlDescription"`
	MetaProductName                 string        `json:"metaProductName"`
	QuantityInSaleIntents           float64       `json:"quantityInSaleIntents"`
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

// AwiseCredentials holds resolved credentials needed for external API calls
type AwiseCredentials struct {
	AuthToken string
	Branch    string
	Company   string
}

// resolveAwiseCredentials centralizes the logic to load and validate
// credentials for a given company. Returns an error with proper context
// that can be mapped to HTTP codes by the caller.
func resolveAwiseCredentials(ctx context.Context, db *gorm.DB, companyID string, logger *zap.Logger) (*AwiseCredentials, error) {
	cred, err := repository.FindAwiseCredentialsByCompanyID(ctx, db, companyID)
	if err != nil {
		logger.Error("failed to fetch awise credentials", zap.Error(err), zap.String("company_id", companyID))
		return nil, fmt.Errorf("fetch_credentials: %w", err)
	}
	if cred == nil || !cred.Token.Valid {
		return nil, fmt.Errorf("credentials_not_configured")
	}

	authToken := cred.Token.String
	branch := ""
	company := ""
	if cred.Branch.Valid { branch = cred.Branch.String }
	if cred.Company.Valid { company = cred.Company.String }
	if branch == "" || company == "" {
		return nil, fmt.Errorf("branch_or_company_missing")
	}

	return &AwiseCredentials{AuthToken: authToken, Branch: branch, Company: company}, nil
}

func getAwiseProducts(w http.ResponseWriter, r *http.Request, cfg *config.Config, db *gorm.DB, logger *zap.Logger) {
	companyID := r.URL.Query().Get("company_id")
	if companyID == "" {
		http.Error(w, "company_id query param is required", http.StatusBadRequest)
		return
	}

	creds, err := resolveAwiseCredentials(r.Context(), db, companyID, logger)
	if err != nil {
		switch err.Error() {
		case "credentials_not_configured":
			http.Error(w, "no awise integration configured for company", http.StatusNotFound)
		case "branch_or_company_missing":
			http.Error(w, "awise branch/company missing for integration", http.StatusConflict)
		default:
			http.Error(w, "failed to resolve awise credentials", http.StatusInternalServerError)
		}
		return
	}

	url := fmt.Sprintf("%s/products/list", awiseBaseURL)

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

	req.Header.Add("Authorization", fmt.Sprintf("Bearer %s", creds.AuthToken))
	req.Header.Add("X-Branch", creds.Branch)
	req.Header.Add("X-Company", creds.Company)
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
			masked := "<EMPTY>"
			if len(creds.AuthToken) > 8 {
				masked = creds.AuthToken[:8]
			} else if creds.AuthToken != "" {
				masked = "****"
			}
			log.Printf("[DEBUG 401] Headers sent - Authorization: Bearer %s..., X-Branch: %s, X-Company: %s",
				masked,
				creds.Branch,
				creds.Company)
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
		ID:                              raw.ID,
		Name:                            raw.Name,
		Code:                            raw.Code,
		BarCode:                         raw.BarCode,
		Unit:                            raw.Unit,
		Service:                         raw.Service,
		ImagesUrl:                       raw.ImagesUrl,
		NetWeight:                      raw.NetWeight,
		GrossWeight:                    raw.GrossWeight,
		Purpose:                        raw.Purpose,
		Observation:                    raw.Observation,
		MetaProductId:                  raw.MetaProductId,
		Variations:                      raw.Variations,
		SendToEcommerce:                 raw.SendToEcommerce,
		Company:                         raw.Company,
		CreatedDateTime:                 raw.CreatedDateTime,
		ChangedDateTime:                 raw.ChangedDateTime,
		SupplierReferences:              raw.SupplierReferences,
		TotalImagesUrl:                  raw.TotalImagesUrl,
		NuvemshopUnrecoverableSyncError: raw.NuvemshopUnrecoverableSyncError,
		HasAvailableStock:               raw.HasAvailableStock,
		IsBellowMinimumStock:            raw.IsBellowMinimumStock,
		IsBelowOrMinimumStock:           raw.IsBelowOrMinimumStock,
		IsAboveOrMaximumStock:           raw.IsAboveOrMaximumStock,
		Brand:                           raw.Brand,
		HtmlDescription:                 raw.HtmlDescription,
		MetaProductName:                 raw.MetaProductName,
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

// UpdateProductRequest represents the request body for updating a product
type UpdateProductRequest struct {
	Observation string `json:"observation"`
}

// AwiseAPIProduct represents the JSON:API format for awise product update
type AwiseAPIProduct struct {
	Data AwiseProductData `json:"data"`
}

type AwiseProductData struct {
	ID         string                 `json:"id"`
	Type       string                 `json:"type"`
	Attributes AwiseProductAttributes `json:"attributes"`
}

type AwiseProductAttributes struct {
	Name        string  `json:"name"`
	Code        string  `json:"code,omitempty"`
	Unit        string  `json:"unit"`
	Price       float64 `json:"price"`
	Observation string  `json:"observation"`
}

// AwiseProductGetResponse represents the response from GET /products/{id}
type AwiseProductGetResponse struct {
	Data struct {
		ID         string `json:"id"`
		Type       string `json:"type"`
		Attributes struct {
			Name        string  `json:"name"`
			Code        string  `json:"code"`
			Unit        string  `json:"unit"`
			Price       float64 `json:"price"`
			Observation string  `json:"observation"`
		} `json:"attributes"`
	} `json:"data"`
}

func updateAwiseProduct(w http.ResponseWriter, r *http.Request, db *gorm.DB, logger *zap.Logger) {
	vars := mux.Vars(r)
	productID := vars["id"]

	if productID == "" {
		segments := strings.Split(strings.Trim(r.URL.Path, "/"), "/")
		if len(segments) >= 3 && segments[len(segments)-2] == "products" {
			productID = segments[len(segments)-1]
		}
		if productID == "" {
			logger.Warn("product id missing after mux Vars and fallback", zap.String("path", r.URL.Path))
			http.Error(w, "product id is required", http.StatusBadRequest)
			return
		}
		logger.Debug("product id recovered via fallback", zap.String("product_id", productID), zap.String("path", r.URL.Path))
	}

	companyID := r.URL.Query().Get("company_id")
	if companyID == "" {
		http.Error(w, "company_id query param is required", http.StatusBadRequest)
		return
	}

	var updateReq UpdateProductRequest
	if err := json.NewDecoder(r.Body).Decode(&updateReq); err != nil {
		http.Error(w, "invalid request body", http.StatusBadRequest)
		return
	}

    creds, err := resolveAwiseCredentials(r.Context(), db, companyID, logger)
    if err != nil {
        switch err.Error() {
        case "credentials_not_configured":
            http.Error(w, "no awise integration configured for company", http.StatusNotFound)
        case "branch_or_company_missing":
            http.Error(w, "awise branch/company missing for integration", http.StatusConflict)
        default:
            http.Error(w, "failed to resolve awise credentials", http.StatusInternalServerError)
        }
        return
    }

	logger.Info("updating awise product",
		zap.String("product_id", productID),
		zap.String("company_id", companyID),
		zap.String("observation", updateReq.Observation),
	)

	getURL := fmt.Sprintf("%s/products/%s", awiseBaseURL, productID)
	client := &http.Client{
		Timeout: 30 * time.Second,
	}

	getReq, err := http.NewRequest("GET", getURL, nil)
	if err != nil {
		logger.Error("error creating GET request", zap.Error(err))
		http.Error(w, "error creating request", http.StatusInternalServerError)
		return
	}

	getReq.Header.Add("Authorization", fmt.Sprintf("Bearer %s", creds.AuthToken))
	getReq.Header.Add("X-Branch", creds.Branch)
	getReq.Header.Add("X-Company", creds.Company)
	getReq.Header.Add("Accept", "application/vnd.api+json")

	getResp, err := client.Do(getReq)
	if err != nil {
		logger.Error("error fetching product", zap.Error(err))
		http.Error(w, "error fetching product from awise API", http.StatusInternalServerError)
		return
	}
	defer getResp.Body.Close()

	getBody, err := io.ReadAll(getResp.Body)
	if err != nil {
		logger.Error("error reading GET response", zap.Error(err))
		http.Error(w, "error reading response from awise API", http.StatusInternalServerError)
		return
	}

	if getResp.StatusCode != http.StatusOK {
		logger.Error("awise API GET returned error",
			zap.Int("status_code", getResp.StatusCode),
			zap.String("body", string(getBody)),
		)
		http.Error(w, fmt.Sprintf("Failed to fetch product: %d", getResp.StatusCode), getResp.StatusCode)
		return
	}

	var productData AwiseProductGetResponse
	if err := json.Unmarshal(getBody, &productData); err != nil {
		logger.Error("error parsing GET response", zap.Error(err))
		http.Error(w, "error parsing product data", http.StatusInternalServerError)
		return
	}

	patchURL := fmt.Sprintf("%s/products/%s", awiseBaseURL, productID)

	// Evita limpar campo code caso venha vazio; só envia se não estiver vazio
	codeValue := productData.Data.Attributes.Code
	awisePayload := AwiseAPIProduct{
		Data: AwiseProductData{
			ID:   productID,
			Type: "products",
			Attributes: AwiseProductAttributes{
				Name:        productData.Data.Attributes.Name,
				Unit:        productData.Data.Attributes.Unit,
				Price:       productData.Data.Attributes.Price,
				Observation: updateReq.Observation,
			},
		},
	}
	if codeValue != "" {
		awisePayload.Data.Attributes.Code = codeValue
	}

	jsonData, err := json.Marshal(awisePayload)
	if err != nil {
		logger.Error("error marshaling request body", zap.Error(err))
		http.Error(w, "error preparing request to awise API", http.StatusInternalServerError)
		return
	}

	req, err := http.NewRequest("PATCH", patchURL, bytes.NewBuffer(jsonData))
	if err != nil {
		logger.Error("error creating request", zap.Error(err))
		http.Error(w, "error creating request", http.StatusInternalServerError)
		return
	}

	req.Header.Add("Authorization", fmt.Sprintf("Bearer %s", creds.AuthToken))
	req.Header.Add("X-Branch", creds.Branch)
	req.Header.Add("X-Company", creds.Company)
	req.Header.Add("Content-Type", "application/vnd.api+json")
	req.Header.Add("Accept", "application/vnd.api+json")

	resp, err := client.Do(req)
	if err != nil {
		logger.Error("error making request", zap.Error(err))
		http.Error(w, "error making request to awise API", http.StatusInternalServerError)
		return
	}
	defer resp.Body.Close()

	body, err := io.ReadAll(resp.Body)
	if err != nil {
		logger.Error("error reading response", zap.Error(err))
		http.Error(w, "error reading response from awise API", http.StatusInternalServerError)
		return
	}

	if resp.StatusCode != http.StatusOK {
		logger.Error("awise API returned error",
			zap.Int("status_code", resp.StatusCode),
			zap.String("body", string(body)),
		)
		http.Error(w, fmt.Sprintf("Awise API returned error: %d", resp.StatusCode), resp.StatusCode)
		return
	}

	response := Response{
		Success: true,
		Data:    map[string]string{"message": "Product updated successfully"},
	}

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)
	json.NewEncoder(w).Encode(response)
}

func healthCheck(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)
	json.NewEncoder(w).Encode(map[string]string{
		"status":  "healthy",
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

	r.HandleFunc("/health", healthCheck).Methods("GET", "OPTIONS")
	dbClient, dbErr := database.NewClient(&cfg, logger)
	if dbErr != nil {
		logger.Fatal("failed to init database", zap.Error(dbErr))
	}

	authProtected := r.PathPrefix("/api/awise").Subrouter()
	authProtected.Use(middleware.AuthMiddleware(&cfg))

	authProtected.HandleFunc("/products", func(w http.ResponseWriter, r *http.Request) {
		getAwiseProducts(w, r, &cfg, dbClient, logger)
	}).Methods("GET", "OPTIONS")

	authProtected.HandleFunc("/products/{id}", func(w http.ResponseWriter, r *http.Request) {
		updateAwiseProduct(w, r, dbClient, logger)
	}).Methods("PATCH", "OPTIONS")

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
