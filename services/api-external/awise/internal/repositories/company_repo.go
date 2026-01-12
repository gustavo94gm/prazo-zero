package repositories

import (
	"context"
	"database/sql"
	"errors"
)

type CompanyCredentials struct {
    Token   string
    Branch  string
    Company string
}

type CompanyRepository interface {
    GetCredentialsByMemberEmail(ctx context.Context, email string) (*CompanyCredentials, error)
}

type sqlCompanyRepository struct {
    db *sql.DB
}

func NewSQLCompanyRepository(db *sql.DB) CompanyRepository {
    return &sqlCompanyRepository{db: db}
}

// GetCredentialsByMemberEmail returns token, branch, company for the company of the given member email.
func (r *sqlCompanyRepository) GetCredentialsByMemberEmail(ctx context.Context, email string) (*CompanyCredentials, error) {
    const q = `
        SELECT c.awise_api_token, c.awise_branch, c.awise_company
        FROM tenants.company_members m
        JOIN tenants.companies c ON c.id = m.company_id
        WHERE LOWER(m.email) = LOWER($1) AND c.deleted_at IS NULL
        LIMIT 1
    `
    var token sql.NullString
    var branch sql.NullString
    var company sql.NullString
    if err := r.db.QueryRowContext(ctx, q, email).Scan(&token, &branch, &company); err != nil {
        if errors.Is(err, sql.ErrNoRows) {
            return nil, nil
        }
        return nil, err
    }
    return &CompanyCredentials{
        Token:   token.String,
        Branch:  branch.String,
        Company: company.String,
    }, nil
}
