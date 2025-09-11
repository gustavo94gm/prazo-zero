package repositories

import (
	"context"
	"database/sql"
	"fmt"
	"persons-config/internal/config"

	_ "github.com/lib/pq"
)

type DatabaseClient struct {
	*sql.DB
}

func NewDatabaseClient(cfg *config.Config) (*DatabaseClient, error) {
	db, err := sql.Open("postgres", cfg.DatabaseURL)
	if err != nil {
		return nil, fmt.Errorf("failed to open database connection: %w", err)
	}

	if err := db.Ping(); err != nil {
		return nil, fmt.Errorf("failed to ping database: %w", err)
	}

	return &DatabaseClient{db}, nil
}

func (c *DatabaseClient) Query(ctx context.Context, sql string, args ...interface{}) (*sql.Rows, error) {
	rows, err := c.DB.QueryContext(ctx, sql, args...)
	if err != nil {
		return nil, fmt.Errorf("failed to execute query: %w", err)
	}
	return rows, nil
}

func (c *DatabaseClient) Exec(ctx context.Context, sql string, args ...interface{}) (sql.Result, error) {
	result, err := c.DB.ExecContext(ctx, sql, args...)
	if err != nil {
		return nil, fmt.Errorf("failed to execute statement: %w", err)
	}
	return result, nil
}

func (c *DatabaseClient) BeginTx(ctx context.Context, opts *sql.TxOptions) (*sql.Tx, error) {
	return c.DB.BeginTx(ctx, opts)
}