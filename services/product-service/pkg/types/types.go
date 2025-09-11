package types

import (
	"time"
)

type APIResponse struct {
	Success bool        `json:"success"`
	Data    interface{} `json:"data,omitempty"`
	Error   string      `json:"error,omitempty"`
	Message string      `json:"message,omitempty"`
}

type ErrorResponse struct {
	Error   string `json:"error"`
	Code    int    `json:"code"`
	Message string `json:"message"`
}

type PaginatedResponse struct {
	Items      interface{} `json:"items"`
	Page       int         `json:"page"`
	PageSize   int         `json:"page_size"`
	Total      int         `json:"total"`
	TotalPages int         `json:"total_pages"`
	HasNext    bool        `json:"has_next"`
	HasPrev    bool        `json:"has_prev"`
}

type GlobalProduct struct {
	EAN          string     `json:"ean" db:"ean"`
	Name         string     `json:"name" db:"name"`
	Brand        *string    `json:"brand" db:"brand"`
	CategoryPath *string    `json:"category_path" db:"category_path"`
	Weight       *float64   `json:"weight" db:"weight"`
	Unit         string     `json:"unit" db:"unit"`
	Description  *string    `json:"description" db:"description"`
	ImageURL     *string    `json:"image_url" db:"image_url"`
	CreatedAt    time.Time  `json:"created_at" db:"created_at"`
	UpdatedAt    time.Time  `json:"updated_at" db:"updated_at"`
}

type CompanyProduct struct {
	ID               string     `json:"id" db:"id"`
	CompanyID        string     `json:"company_id" db:"company_id"`
	EAN              string     `json:"ean" db:"ean"`
	CustomName       *string    `json:"custom_name" db:"custom_name"`
	CustomCategory   *string    `json:"custom_category" db:"custom_category"`
	InternalCode     *string    `json:"internal_code" db:"internal_code"`
	MinStockAlert    int        `json:"min_stock_alert" db:"min_stock_alert"`
	MaxStockCapacity *int       `json:"max_stock_capacity" db:"max_stock_capacity"`
	IsActive         bool       `json:"is_active" db:"is_active"`
	CreatedAt        time.Time  `json:"created_at" db:"created_at"`
	UpdatedAt        time.Time  `json:"updated_at" db:"updated_at"`
}

type StoreInventory struct {
	ID                 string     `json:"id" db:"id"`
	StoreID            string     `json:"store_id" db:"store_id"`
	CompanyProductID   string     `json:"company_product_id" db:"company_product_id"`
	BatchNumber        *string    `json:"batch_number" db:"batch_number"`
	ExpiryDate         *time.Time `json:"expiry_date" db:"expiry_date"`
	RegisteredDate     time.Time  `json:"registered_date" db:"registered_date"`
	QuantityInStock    int        `json:"quantity_in_stock" db:"quantity_in_stock"`
	QuantityReserved   int        `json:"quantity_reserved" db:"quantity_reserved"`
	LocationInStore    *string    `json:"location_in_store" db:"location_in_store"`
	SupplierInfo       *string    `json:"supplier_info" db:"supplier_info"`
	Notes              *string    `json:"notes" db:"notes"`
	CreatedAt          time.Time  `json:"created_at" db:"created_at"`
	UpdatedAt          time.Time  `json:"updated_at" db:"updated_at"`
}

type Product struct {
	// global_products
	EAN          string  `json:"ean"`
	Name         string  `json:"name"`
	Brand        *string `json:"brand"`
	CategoryPath *string `json:"category_path"`
	Weight       *float64 `json:"weight"`
	Unit         string  `json:"unit"`
	Description  *string `json:"description"`
	ImageURL     *string `json:"image_url"`
	
	// company_products
	ID               string  `json:"id"`
	CompanyID        string  `json:"company_id"`
	CustomName       *string `json:"custom_name"`
	CustomCategory   *string `json:"custom_category"`
	InternalCode     *string `json:"internal_code"`
	MinStockAlert    int     `json:"min_stock_alert"`
	MaxStockCapacity *int    `json:"max_stock_capacity"`
	IsActive         bool    `json:"is_active"`
	
	// store_inventory (aggregated)
	TotalStock       int                `json:"total_stock"`
	TotalReserved    int                `json:"total_reserved"`
	StoreInventories []StoreInventory   `json:"store_inventories,omitempty"`
	
	DisplayName      string             `json:"display_name"`
	Category         string             `json:"category"`
	
	CreatedAt        time.Time          `json:"created_at"`
	UpdatedAt        time.Time          `json:"updated_at"`
}

type CreateProductRequest struct {
	EAN              string  `json:"ean" binding:"required"`
	Name             string  `json:"name" binding:"required"`
	Brand            *string `json:"brand"`
	CategoryPath     *string `json:"category_path"`
	Weight           *float64 `json:"weight"`
	Unit             string  `json:"unit"`
	Description      *string `json:"description"`
	ImageURL         *string `json:"image_url"`
	CustomName       *string `json:"custom_name"`
	CustomCategory   *string `json:"custom_category"`
	InternalCode     *string `json:"internal_code"`
	MinStockAlert    int     `json:"min_stock_alert"`
	MaxStockCapacity *int    `json:"max_stock_capacity"`
}

type UpdateProductRequest struct {
	Name             *string  `json:"name"`
	Brand            *string  `json:"brand"`
	CategoryPath     *string  `json:"category_path"`
	Weight           *float64 `json:"weight"`
	Unit             *string  `json:"unit"`
	Description      *string  `json:"description"`
	ImageURL         *string  `json:"image_url"`
	CustomName       *string  `json:"custom_name"`
	CustomCategory   *string  `json:"custom_category"`
	InternalCode     *string  `json:"internal_code"`
	MinStockAlert    *int     `json:"min_stock_alert"`
	MaxStockCapacity *int     `json:"max_stock_capacity"`
	IsActive         *bool    `json:"is_active"`
}

type ProductQueryParams struct {
	Page         int    `form:"page" json:"page"`
	PageSize     int    `form:"page_size" json:"page_size"`
	Search       string `form:"search" json:"search"`
	EAN          string `form:"ean" json:"ean"`
	Category     string `form:"category" json:"category"`
	Brand        string `form:"brand" json:"brand"`
	InternalCode string `form:"internal_code" json:"internal_code"`
	IsActive     *bool  `form:"is_active" json:"is_active"`
	WithStock    bool   `form:"with_stock" json:"with_stock"`
	StoreID      string `form:"store_id" json:"store_id"`
}

type UpdateInventoryRequest struct {
	BatchNumber        *string    `json:"batch_number"`
	ExpiryDate         *time.Time `json:"expiry_date"`
	QuantityInStock    *int       `json:"quantity_in_stock"`
	QuantityReserved   *int       `json:"quantity_reserved"`
	LocationInStore    *string    `json:"location_in_store"`
	SupplierInfo       *string    `json:"supplier_info"`
	Notes              *string    `json:"notes"`
}

type QueryRequest struct {
	SQL  string        `json:"sql"`
	Args []interface{} `json:"args"`
}

type QueryResponse struct {
	Rows    []map[string]interface{} `json:"rows"`
	Columns []string                 `json:"columns"`
	Error   string                   `json:"error,omitempty"`
}

type AuthContext struct {
	UserID    string `json:"user_id"`
	CompanyID string `json:"company_id"`
	MemberID  string `json:"member_id"`
	Email     string `json:"email"`
}

type HealthResponse struct {
	Status      string            `json:"status"`
	Version     string            `json:"version"`
	Timestamp   time.Time         `json:"timestamp"`
	Uptime      string            `json:"uptime"`
	Environment string            `json:"environment"`
	Services    map[string]string `json:"services"`
}
