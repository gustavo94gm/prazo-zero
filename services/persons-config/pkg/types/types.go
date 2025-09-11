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

type ExecRequest struct {
	SQL  string        `json:"sql"`
	Args []interface{} `json:"args,omitempty"`
}

type ExecResponse struct {
	RowsAffected int64 `json:"rows_affected"`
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

type ErrorResponse struct {
	Error   string `json:"error"`
	Code    int    `json:"code"`
	Message string `json:"message"`
}