package types

// Database Service Request/Response Types

// QueryRequest represents a query request to the database service
type QueryRequest struct {
	Query string        `json:"query"`
	Args  []interface{} `json:"args,omitempty"`
}

// QueryResponse represents a query response from the database service
type QueryResponse struct {
	Rows    []map[string]interface{} `json:"rows"`
	Columns []string                 `json:"columns"`
	Success bool                     `json:"success"`
	Error   string                   `json:"error,omitempty"`
}

// ExecuteRequest represents an execute request to the database service
type ExecuteRequest struct {
	Query string        `json:"query"`
	Args  []interface{} `json:"args,omitempty"`
}

// ExecuteResponse represents an execute response from the database service
type ExecuteResponse struct {
	RowsAffected int64  `json:"rows_affected"`
	LastInsertID int64  `json:"last_insert_id,omitempty"`
	Success      bool   `json:"success"`
	Error        string `json:"error,omitempty"`
}

// TransactionQuery represents a single query in a transaction
type TransactionQuery struct {
	Query string        `json:"query"`
	Args  []interface{} `json:"args,omitempty"`
}

// TransactionRequest represents a transaction request to the database service
type TransactionRequest struct {
	Queries []TransactionQuery `json:"queries"`
}

// TransactionResponse represents a transaction response from the database service
type TransactionResponse struct {
	Results []interface{} `json:"results"`
	Success bool          `json:"success"`
	Error   string        `json:"error,omitempty"`
}

// Product Types

// Product represents a product entity
type Product struct {
	ID           int    `json:"id" gorm:"primaryKey"`
	Name         string `json:"name" gorm:"not null"`
	EAN          string `json:"ean" gorm:"uniqueIndex;not null"`
	Brand        string `json:"brand"`
	Category     string `json:"category"`
	Description  string `json:"description"`
	Price        int    `json:"price"` // Price in cents to avoid float issues
	UserID       string `json:"user_id" gorm:"not null"`
	CreatedAt    string `json:"created_at"`
	UpdatedAt    string `json:"updated_at"`
}

// CreateProductRequest represents a request to create a new product
type CreateProductRequest struct {
	Name        string `json:"name" binding:"required"`
	EAN         string `json:"ean" binding:"required"`
	Brand       string `json:"brand"`
	Category    string `json:"category"`
	Description string `json:"description"`
	Price       int    `json:"price" binding:"min=0"`
}

// UpdateProductRequest represents a request to update a product
type UpdateProductRequest struct {
	Name        *string `json:"name,omitempty"`
	Brand       *string `json:"brand,omitempty"`
	Category    *string `json:"category,omitempty"`
	Description *string `json:"description,omitempty"`
	Price       *int    `json:"price,omitempty" binding:"omitempty,min=0"`
}

// ProductsResponse represents a list of products response
type ProductsResponse struct {
	Products []Product `json:"products"`
	Total    int       `json:"total"`
	Page     int       `json:"page"`
	Limit    int       `json:"limit"`
}

// API Response Types

// SuccessResponse represents a successful API response
type SuccessResponse struct {
	Success bool        `json:"success"`
	Data    interface{} `json:"data,omitempty"`
	Message string      `json:"message,omitempty"`
}

// ErrorResponse represents an error API response
type ErrorResponse struct {
	Success bool   `json:"success"`
	Error   string `json:"error"`
	Code    string `json:"code,omitempty"`
}

// HealthCheckResponse represents a health check response
type HealthCheckResponse struct {
	Status    string `json:"status"`
	Service   string `json:"service"`
	Version   string `json:"version"`
	Timestamp string `json:"timestamp"`
}
