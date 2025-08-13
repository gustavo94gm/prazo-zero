package services

import (
	"context"
	"fmt"
	"log"
	"time"

	"database-service/internal/config"
	"database-service/pkg/types"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

// DatabaseService handles PostgreSQL connections and operations
type DatabaseService struct {
	pool      *pgxpool.Pool
	config    *config.Config
	startTime time.Time
}

// NewDatabaseService creates a new database service with connection pool
func NewDatabaseService(cfg *config.Config) (*DatabaseService, error) {
	// Parse the connection configuration
	poolConfig, err := pgxpool.ParseConfig(cfg.DatabaseURL)
	if err != nil {
		return nil, fmt.Errorf("failed to parse database URL: %v", err)
	}

	// Configure connection pool settings
	poolConfig.MinConns = cfg.DB.MinConns
	poolConfig.MaxConns = cfg.DB.MaxConns
	poolConfig.MaxConnLifetime = cfg.DB.MaxConnLifetime
	poolConfig.MaxConnIdleTime = cfg.DB.MaxConnIdleTime
	poolConfig.HealthCheckPeriod = cfg.DB.HealthCheck

	// Set up connection hooks for logging and monitoring
	poolConfig.BeforeConnect = func(ctx context.Context, config *pgx.ConnConfig) error {
		log.Printf("Establishing new database connection to %s", config.Host)
		return nil
	}

	poolConfig.AfterConnect = func(ctx context.Context, conn *pgx.Conn) error {
		// Execute any initialization queries here if needed
		return nil
	}

	poolConfig.BeforeAcquire = func(ctx context.Context, conn *pgx.Conn) bool {
		// Return true to allow acquisition, false to reject and try another connection
		return true
	}

	poolConfig.AfterRelease = func(conn *pgx.Conn) bool {
		// Return true to return connection to pool, false to close it
		return true
	}

	// Create the connection pool
	pool, err := pgxpool.NewWithConfig(context.Background(), poolConfig)
	if err != nil {
		return nil, fmt.Errorf("failed to create connection pool: %v", err)
	}

	// Test the connection
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	if err := pool.Ping(ctx); err != nil {
		return nil, fmt.Errorf("failed to ping database: %v", err)
	}

	log.Printf("Database connection pool initialized successfully (min=%d, max=%d)", 
		cfg.DB.MinConns, cfg.DB.MaxConns)

	return &DatabaseService{
		pool:      pool,
		config:    cfg,
		startTime: time.Now(),
	}, nil
}

// Query executes a SELECT query and returns rows
func (ds *DatabaseService) Query(ctx context.Context, req *types.QueryRequest) (*types.QueryResponse, error) {
	start := time.Now()
	
	rows, err := ds.pool.Query(ctx, req.SQL, req.Args...)
	if err != nil {
		log.Printf("Query failed (took %v): %v", time.Since(start), err)
		return &types.QueryResponse{Error: err.Error()}, nil
	}
	defer rows.Close()

	// Collect columns
	fieldDescriptions := rows.FieldDescriptions()
	columns := make([]string, len(fieldDescriptions))
	for i, field := range fieldDescriptions {
		columns[i] = field.Name
	}

	// Collect rows
	var result []map[string]interface{}
	for rows.Next() {
		values, err := rows.Values()
		if err != nil {
			return &types.QueryResponse{Error: err.Error()}, nil
		}

		row := make(map[string]interface{})
		for i, value := range values {
			row[columns[i]] = value
		}
		result = append(result, row)
	}

	if err := rows.Err(); err != nil {
		return &types.QueryResponse{Error: err.Error()}, nil
	}

	log.Printf("Query executed successfully (took %v, returned %d rows)", 
		time.Since(start), len(result))

	return &types.QueryResponse{
		Rows:    result,
		Columns: columns,
	}, nil
}

// Exec executes an INSERT, UPDATE, or DELETE statement
func (ds *DatabaseService) Exec(ctx context.Context, req *types.ExecRequest) (*types.ExecResponse, error) {
	start := time.Now()
	
	commandTag, err := ds.pool.Exec(ctx, req.SQL, req.Args...)
	if err != nil {
		log.Printf("Exec failed (took %v): %v", time.Since(start), err)
		return &types.ExecResponse{Error: err.Error()}, nil
	}

	rowsAffected := commandTag.RowsAffected()
	log.Printf("Exec executed successfully (took %v, affected %d rows)", 
		time.Since(start), rowsAffected)

	return &types.ExecResponse{
		RowsAffected: rowsAffected,
	}, nil
}

// Transaction executes multiple statements in a transaction
func (ds *DatabaseService) Transaction(ctx context.Context, req *types.TransactionRequest) (*types.TransactionResponse, error) {
	start := time.Now()
	
	tx, err := ds.pool.Begin(ctx)
	if err != nil {
		log.Printf("Transaction begin failed: %v", err)
		return &types.TransactionResponse{Error: err.Error()}, nil
	}
	defer tx.Rollback(ctx) // Will be ignored if already committed

	results := make([]types.StatementResult, len(req.Statements))

	for i, stmt := range req.Statements {
		if isSelectStatement(stmt.SQL) {
			// Handle SELECT statements
			rows, err := tx.Query(ctx, stmt.SQL, stmt.Args...)
			if err != nil {
				results[i].Error = err.Error()
				log.Printf("Transaction statement %d failed: %v", i, err)
				return &types.TransactionResponse{
					Results: results,
					Error:   fmt.Sprintf("statement %d failed: %v", i, err),
				}, nil
			}

			// Process rows
			fieldDescriptions := rows.FieldDescriptions()
			columns := make([]string, len(fieldDescriptions))
			for j, field := range fieldDescriptions {
				columns[j] = field.Name
			}

			var rowData []map[string]interface{}
			for rows.Next() {
				values, err := rows.Values()
				if err != nil {
					rows.Close()
					results[i].Error = err.Error()
					return &types.TransactionResponse{
						Results: results,
						Error:   fmt.Sprintf("statement %d failed: %v", i, err),
					}, nil
				}

				row := make(map[string]interface{})
				for j, value := range values {
					row[columns[j]] = value
				}
				rowData = append(rowData, row)
			}
			rows.Close()

			if err := rows.Err(); err != nil {
				results[i].Error = err.Error()
				return &types.TransactionResponse{
					Results: results,
					Error:   fmt.Sprintf("statement %d failed: %v", i, err),
				}, nil
			}

			results[i].Rows = rowData
			results[i].Columns = columns
		} else {
			// Handle INSERT, UPDATE, DELETE statements
			commandTag, err := tx.Exec(ctx, stmt.SQL, stmt.Args...)
			if err != nil {
				results[i].Error = err.Error()
				log.Printf("Transaction statement %d failed: %v", i, err)
				return &types.TransactionResponse{
					Results: results,
					Error:   fmt.Sprintf("statement %d failed: %v", i, err),
				}, nil
			}
			results[i].RowsAffected = commandTag.RowsAffected()
		}
	}

	// Commit the transaction
	if err := tx.Commit(ctx); err != nil {
		log.Printf("Transaction commit failed: %v", err)
		return &types.TransactionResponse{
			Results: results,
			Error:   fmt.Sprintf("commit failed: %v", err),
		}, nil
	}

	log.Printf("Transaction executed successfully (took %v, %d statements)", 
		time.Since(start), len(req.Statements))

	return &types.TransactionResponse{
		Results: results,
	}, nil
}

// Health returns database health status and connection pool statistics
func (ds *DatabaseService) Health(ctx context.Context) (*types.DatabaseHealth, *types.PoolStats, error) {
	start := time.Now()
	
	// Test database connectivity
	err := ds.pool.Ping(ctx)
	latency := time.Since(start)
	
	status := "healthy"
	if err != nil {
		status = "unhealthy"
	}

	// Get pool statistics
	stat := ds.pool.Stat()
	
	dbHealth := &types.DatabaseHealth{
		Status:      status,
		Latency:     latency,
		Connections: int(stat.TotalConns()),
	}

	poolStats := &types.PoolStats{
		TotalConns:       stat.TotalConns(),
		IdleConns:        stat.IdleConns(),
		AcquiredConns:    stat.AcquiredConns(),
		ConstructingConn: stat.ConstructingConns(),
		MaxConns:         stat.MaxConns(),
	}

	return dbHealth, poolStats, err
}

// Close closes the database connection pool
func (ds *DatabaseService) Close() {
	if ds.pool != nil {
		log.Println("Closing database connection pool")
		ds.pool.Close()
	}
}

// GetUptime returns the service uptime
func (ds *DatabaseService) GetUptime() time.Duration {
	return time.Since(ds.startTime)
}

// isSelectStatement checks if a SQL statement is a SELECT
func isSelectStatement(sql string) bool {
	// Simple check - could be more sophisticated
	trimmed := fmt.Sprintf("%.10s", sql)
	return len(trimmed) >= 6 && (trimmed[:6] == "SELECT" || trimmed[:6] == "select")
}
