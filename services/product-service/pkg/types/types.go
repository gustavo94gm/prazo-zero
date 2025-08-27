package types

type QueryRequest struct {
	SQL  string        `json:"sql"`
	Args []interface{} `json:"args,omitempty"`
}

type QueryResponse struct {
	Rows    []map[string]interface{} `json:"rows,omitempty"`
	Columns []string                 `json:"columns,omitempty"`
	Error   string                   `json:"error,omitempty"`
}

type ExecuteRequest struct {
	SQL  string        `json:"sql"`
	Args []interface{} `json:"args,omitempty"`
}

type ExecuteResponse struct {
	RowsAffected int64  `json:"rows_affected"`
	Error        string `json:"error,omitempty"`
}

type TransactionStatement struct {
	SQL  string        `json:"sql"`
	Args []interface{} `json:"args,omitempty"`
}

type TransactionRequest struct {
	Statements []TransactionStatement `json:"statements"`
}

type TransactionStatementResult struct {
	RowsAffected int64                    `json:"rows_affected,omitempty"`
	Rows         []map[string]interface{} `json:"rows,omitempty"`
	Columns      []string                 `json:"columns,omitempty"`
	Error        string                   `json:"error,omitempty"`
}

type TransactionResponse struct {
	Results []TransactionStatementResult `json:"results,omitempty"`
	Error   string                       `json:"error,omitempty"`
}

// Database Schema Types

// Produto represents a product instance in app.produtos table
type Produto struct {
	ID                  int64  `json:"id"`                     // bigserial primary key
	MercadoID           int64  `json:"mercado_id"`             // references app.mercados(id)
	ProdutoEAN          string `json:"produto_ean"`            // references app.produtos_info(ean)
	DataDeCadastro      string `json:"data_de_cadastro"`       // timestamptz
	DataDeValidade      *string `json:"data_de_validade"`      // date (nullable)
	Lote                *string `json:"lote"`                  // text (nullable)
	QuantidadeEmEstoque int    `json:"quantidade_em_estoque"`  // int4 default 0
}

// ProdutoInfo represents product information in app.produtos_info table
type ProdutoInfo struct {
	EAN            string  `json:"ean"`              // text primary key
	NomeDoProduto  string  `json:"nome_do_produto"`  // text not null
	CreatedAt      string  `json:"created_at"`       // timestamptz
	UpdatedAt      string  `json:"updated_at"`       // timestamptz
	Peso           *float64 `json:"peso"`            // numeric (nullable)
}

// Mercado represents a market/store in app.mercados table
type Mercado struct {
	ID         int64  `json:"id"`          // bigserial primary key
	Reference  string `json:"reference"`   // text unique
	Name       string `json:"name"`        // text not null
	APIKeyHash *string `json:"api_key_hash"` // text (nullable)
	CreatedAt  string `json:"created_at"`  // timestamptz
}

// GestaoMercado represents user-market relationship in app.gestao_mercado table
type GestaoMercado struct {
	MercadoID    int64  `json:"mercado_id"`  // references app.mercados(id)
	UsuarioID    string `json:"usuario_id"`  // references public."user"(id)
	Verification *string `json:"verification"` // text (nullable)
}

// ProdutoLog represents operation logs in app.produtos_logs table
type ProdutoLog struct {
	ID           int64       `json:"id"`             // bigserial primary key
	ProdutoID    int64       `json:"produto_id"`     // references app.produtos(id)
	AutorID      *string     `json:"autor_id"`       // references public."user"(id) (nullable)
	Operacao     string      `json:"operacao"`       // text not null
	DadosAntigos interface{} `json:"dados_antigos"`  // jsonb (nullable)
	DadosNovos   interface{} `json:"dados_novos"`    // jsonb (nullable)
	CriadoEm     string      `json:"criado_em"`      // timestamptz
}

// Combined Product View (JOIN between produtos and produtos_info)
type Product struct {
	// From app.produtos
	ID                  int64   `json:"id"`
	MercadoID           int64   `json:"mercado_id"`
	ProdutoEAN          string  `json:"produto_ean"`
	DataDeCadastro      string  `json:"data_de_cadastro"`
	DataDeValidade      *string `json:"data_de_validade"`
	Lote                *string `json:"lote"`
	QuantidadeEmEstoque int     `json:"quantidade_em_estoque"`
	
	// From app.produtos_info
	NomeDoProduto string   `json:"nome_do_produto"`
	Peso          *float64 `json:"peso"`
	InfoCreatedAt string   `json:"info_created_at"`
	InfoUpdatedAt string   `json:"info_updated_at"`
}

// Request/Response Types

// CreateProductRequest represents a request to create a new product
type CreateProductRequest struct {
	MercadoID           int64    `json:"mercado_id" binding:"required"`
	ProdutoEAN          string   `json:"produto_ean" binding:"required"`
	NomeDoProduto       string   `json:"nome_do_produto" binding:"required"`
	DataDeValidade      *string  `json:"data_de_validade"`
	Lote                *string  `json:"lote"`
	QuantidadeEmEstoque int      `json:"quantidade_em_estoque" binding:"min=0"`
	Peso                *float64 `json:"peso"`
}

// UpdateProductRequest represents a request to update a product
type UpdateProductRequest struct {
	DataDeValidade      *string  `json:"data_de_validade,omitempty"`
	Lote                *string  `json:"lote,omitempty"`
	QuantidadeEmEstoque *int     `json:"quantidade_em_estoque,omitempty" binding:"omitempty,min=0"`
	NomeDoProduto       *string  `json:"nome_do_produto,omitempty"`
	Peso                *float64 `json:"peso,omitempty"`
}

// ProductsResponse represents a list of products response
type ProductsResponse struct {
	Products []Product `json:"products"`
	Total    int       `json:"total"`
	Page     int       `json:"page"`
	Limit    int       `json:"limit"`
}

// Market Access and Context Types

// UserMarketAccess represents the markets a user has access to
type UserMarketAccess struct {
	UserID   string   `json:"user_id"`
	Markets  []int64  `json:"markets"`
}

// MarketContext represents the market context for operations
type MarketContext struct {
	UserID    string `json:"user_id"`
	MercadoID int64  `json:"mercado_id"`
}

// LogOperationType represents the type of operation being logged
type LogOperationType string

const (
	LogOperationCreate LogOperationType = "CREATE"
	LogOperationUpdate LogOperationType = "UPDATE"
	LogOperationDelete LogOperationType = "DELETE"
)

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
