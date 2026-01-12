package repository

import (
	"context"
	"database/sql"

	"gorm.io/gorm"
)

type AwiseCredentials struct {
    Token   sql.NullString `gorm:"column:awise_api_token"`
    Branch  sql.NullString `gorm:"column:awise_branch"`
    Company sql.NullString `gorm:"column:awise_company"`
}

// FindAwiseCredentialsByCompanyID finds company credentials by company ID
func FindAwiseCredentialsByCompanyID(ctx context.Context, db *gorm.DB, companyID string) (*AwiseCredentials, error) {
    var cred AwiseCredentials
    err := db.WithContext(ctx).Raw(`
        SELECT c.awise_api_token, c.awise_branch, c.awise_company
        FROM tenants.companies c
        WHERE c.id = ?::uuid AND c.deleted_at IS NULL
        LIMIT 1
    `, companyID).Scan(&cred).Error
    if err != nil {
        return nil, err
    }
    return &cred, nil
}