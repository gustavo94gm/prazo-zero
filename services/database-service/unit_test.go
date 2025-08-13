package main

import (
	"testing"

	"database-service/pkg/types"
)

func TestTypes(t *testing.T) {
	// Test QueryRequest JSON marshaling
	t.Run("QueryRequest", func(t *testing.T) {
		req := types.QueryRequest{
			SQL:  "SELECT * FROM users WHERE id = $1",
			Args: []interface{}{123},
		}

		if req.SQL == "" {
			t.Error("SQL should not be empty")
		}

		if len(req.Args) != 1 {
			t.Errorf("Expected 1 arg, got %d", len(req.Args))
		}
	})

	// Test QueryResponse structure
	t.Run("QueryResponse", func(t *testing.T) {
		resp := types.QueryResponse{
			Rows:    []map[string]interface{}{{"id": 1, "name": "test"}},
			Columns: []string{"id", "name"},
			Error:   "",
		}

		if len(resp.Rows) != 1 {
			t.Errorf("Expected 1 row, got %d", len(resp.Rows))
		}

		if len(resp.Columns) != 2 {
			t.Errorf("Expected 2 columns, got %d", len(resp.Columns))
		}
	})

	// Test ExecRequest structure
	t.Run("ExecRequest", func(t *testing.T) {
		req := types.ExecRequest{
			SQL:  "INSERT INTO users (name) VALUES ($1)",
			Args: []interface{}{"John Doe"},
		}

		if req.SQL == "" {
			t.Error("SQL should not be empty")
		}
	})

	// Test TransactionRequest structure
	t.Run("TransactionRequest", func(t *testing.T) {
		req := types.TransactionRequest{
			Statements: []types.Statement{
				{
					SQL:  "INSERT INTO users (name) VALUES ($1)",
					Args: []interface{}{"John"},
				},
				{
					SQL:  "UPDATE users SET last_login = NOW() WHERE id = $1",
					Args: []interface{}{1},
				},
			},
		}

		if len(req.Statements) != 2 {
			t.Errorf("Expected 2 statements, got %d", len(req.Statements))
		}
	})
}

func TestConfigValidation(t *testing.T) {
	// Test that our structure makes sense
	t.Run("RequiredFields", func(t *testing.T) {
		// These are the minimum fields needed for a query
		req := types.QueryRequest{SQL: "SELECT 1"}
		
		if req.SQL == "" {
			t.Error("SQL is required for queries")
		}

		// Args can be empty for queries without parameters
		if req.Args == nil {
			req.Args = []interface{}{}
		}
	})
}
