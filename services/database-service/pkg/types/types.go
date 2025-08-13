package types

import (
	"time"
)

// QueryRequest represents a database query request
type QueryRequest struct {
	SQL  string        `json:"sql"`
	Args []interface{} `json:"args,omitempty"`
}

// QueryResponse represents a database query response
type QueryResponse struct {
	Rows    []map[string]interface{} `json:"rows,omitempty"`
	Columns []string                 `json:"columns,omitempty"`
	Error   string                   `json:"error,omitempty"`
}

// ExecRequest represents a database execution request (INSERT, UPDATE, DELETE)
type ExecRequest struct {
	SQL  string        `json:"sql"`
	Args []interface{} `json:"args,omitempty"`
}

// ExecResponse represents a database execution response
type ExecResponse struct {
	RowsAffected int64  `json:"rows_affected"`
	Error        string `json:"error,omitempty"`
}

// TransactionRequest represents a batch transaction request
type TransactionRequest struct {
	Statements []Statement `json:"statements"`
}

// Statement represents a single statement in a transaction
type Statement struct {
	SQL  string        `json:"sql"`
	Args []interface{} `json:"args,omitempty"`
}

// TransactionResponse represents a batch transaction response
type TransactionResponse struct {
	Results []StatementResult `json:"results,omitempty"`
	Error   string           `json:"error,omitempty"`
}

// StatementResult represents the result of a single statement in a transaction
type StatementResult struct {
	RowsAffected int64                    `json:"rows_affected,omitempty"`
	Rows         []map[string]interface{} `json:"rows,omitempty"`
	Columns      []string                 `json:"columns,omitempty"`
	Error        string                   `json:"error,omitempty"`
}

// HealthResponse represents health check response
type HealthResponse struct {
	Status    string            `json:"status"`
	Timestamp time.Time         `json:"timestamp"`
	Database  DatabaseHealth    `json:"database"`
	Redis     RedisHealth       `json:"redis,omitempty"`
	Tracing   TracingHealth     `json:"tracing,omitempty"`
	Pool      PoolStats         `json:"pool"`
	Version   string            `json:"version"`
	Uptime    time.Duration     `json:"uptime"`
	Checks    map[string]string `json:"checks"`
}

// DatabaseHealth represents database health status
type DatabaseHealth struct {
	Status      string        `json:"status"`
	Latency     time.Duration `json:"latency"`
	Connections int           `json:"connections"`
}

// RedisHealth represents Redis health status
type RedisHealth struct {
	Status  string        `json:"status"`
	Latency time.Duration `json:"latency"`
}

// TracingHealth represents tracing health status
type TracingHealth struct {
	Enabled  bool   `json:"enabled"`
	Status   string `json:"status"`
	Endpoint string `json:"endpoint,omitempty"`
}

// PoolStats represents connection pool statistics
type PoolStats struct {
	TotalConns       int32 `json:"total_conns"`
	IdleConns        int32 `json:"idle_conns"`
	AcquiredConns    int32 `json:"acquired_conns"`
	ConstructingConn int32 `json:"constructing_conns"`
	MaxConns         int32 `json:"max_conns"`
}

// ErrorResponse represents an error response
type ErrorResponse struct {
	Error   string `json:"error"`
	Code    int    `json:"code"`
	Message string `json:"message"`
}
