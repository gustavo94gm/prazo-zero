package types

import (
	"time"
)

type QueryRequest struct {
	SQL  string        `json:"sql"`
	Args []interface{} `json:"args,omitempty"`
}

type QueryResponse struct {
	Rows    []map[string]interface{} `json:"rows,omitempty"`
	Columns []string                 `json:"columns,omitempty"`
	Error   string                   `json:"error,omitempty"`
}

type ExecRequest struct {
	SQL  string        `json:"sql"`
	Args []interface{} `json:"args,omitempty"`
}

type ExecResponse struct {
	RowsAffected int64  `json:"rows_affected"`
	Error        string `json:"error,omitempty"`
}

type TransactionRequest struct {
	Statements []Statement `json:"statements"`
}

type Statement struct {
	SQL  string        `json:"sql"`
	Args []interface{} `json:"args,omitempty"`
}

type TransactionResponse struct {
	Results []StatementResult `json:"results,omitempty"`
	Error   string           `json:"error,omitempty"`
}

type StatementResult struct {
	RowsAffected int64                    `json:"rows_affected,omitempty"`
	Rows         []map[string]interface{} `json:"rows,omitempty"`
	Columns      []string                 `json:"columns,omitempty"`
	Error        string                   `json:"error,omitempty"`
}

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

type DatabaseHealth struct {
	Status      string        `json:"status"`
	Latency     time.Duration `json:"latency"`
	Connections int           `json:"connections"`
}

type RedisHealth struct {
	Status  string        `json:"status"`
	Latency time.Duration `json:"latency"`
}

type TracingHealth struct {
	Enabled  bool   `json:"enabled"`
	Status   string `json:"status"`
	Endpoint string `json:"endpoint,omitempty"`
}

type PoolStats struct {
	TotalConns       int32 `json:"total_conns"`
	IdleConns        int32 `json:"idle_conns"`
	AcquiredConns    int32 `json:"acquired_conns"`
	ConstructingConn int32 `json:"constructing_conns"`
	MaxConns         int32 `json:"max_conns"`
}

type ErrorResponse struct {
	Error   string `json:"error"`
	Code    int    `json:"code"`
	Message string `json:"message"`
}
