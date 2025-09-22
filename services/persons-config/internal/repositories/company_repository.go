package repositories

import (
	"context"
	"database/sql"
	"encoding/json"
	"fmt"
	"persons-config/internal/models"
	"time"
)

type CompanyRepository struct {
	dbClient *DatabaseClient
}

func NewCompanyRepository(dbClient *DatabaseClient) *CompanyRepository {
	return &CompanyRepository{
		dbClient: dbClient,
	}
}

func (r *CompanyRepository) List(ctx context.Context, userID string, page, limit int, search string) ([]models.Company, error) {
	offset := (page - 1) * limit
	query := `
		SELECT id, name, owner_id, status, settings, created_at, updated_at
		FROM tenants.companies
		WHERE owner_id = $1
	`
	args := []interface{}{userID}

	if search != "" {
		query += " AND name ILIKE $" + fmt.Sprint(len(args)+1)
		args = append(args, "%"+search+"%")
	}

	query += " ORDER BY created_at DESC LIMIT $" + fmt.Sprint(len(args)+1) + " OFFSET $" + fmt.Sprint(len(args)+2)
	args = append(args, limit, offset)

	rows, err := r.dbClient.Query(ctx, query, args...)
	if err != nil {
		return nil, fmt.Errorf("failed to query companies: %w", err)
	}
	defer rows.Close()

	companies := make([]models.Company, 0)
	for rows.Next() {
		var company models.Company
		var settings []byte
		if err := rows.Scan(&company.ID, &company.Name, &company.OwnerID, &company.Status, &settings, &company.CreatedAt, &company.UpdatedAt); err != nil {
			return nil, fmt.Errorf("failed to scan company: %w", err)
		}
		if settings != nil {
			company.Settings = json.RawMessage(settings)
		}
		companies = append(companies, company)
	}

	return companies, nil
}

func (r *CompanyRepository) Create(ctx context.Context, company *models.Company) error {
	query := `
		INSERT INTO tenants.companies (name, owner_id, status, settings)
		VALUES ($1, $2, $3, $4)
		RETURNING id, created_at, updated_at
	`
	err := r.dbClient.QueryRowContext(ctx, query, company.Name, company.OwnerID, company.Status, string(company.Settings)).Scan(&company.ID, &company.CreatedAt, &company.UpdatedAt)
	if err != nil {
		return fmt.Errorf("failed to create company: %w", err)
	}
	return nil
}

func (r *CompanyRepository) GetByID(ctx context.Context, id string) (*models.Company, error) {
	query := `
		SELECT id, name, owner_id, status, settings, created_at, updated_at
		FROM tenants.companies
		WHERE id = $1
	`
	var company models.Company
	var settings []byte
	err := r.dbClient.QueryRowContext(ctx, query, id).Scan(&company.ID, &company.Name, &company.OwnerID, &company.Status, &settings, &company.CreatedAt, &company.UpdatedAt)
	if err != nil {
		if err == sql.ErrNoRows {
			return nil, fmt.Errorf("company not found")
		}
		return nil, fmt.Errorf("failed to query company: %w", err)
	}
	if settings != nil {
		company.Settings = json.RawMessage(settings)
	}
	return &company, nil
}

func (r *CompanyRepository) Update(ctx context.Context, company *models.Company) error {
	query := `
		UPDATE tenants.companies
		SET name = $1, status = $2, settings = $3, updated_at = $4
		WHERE id = $5
	`
	company.UpdatedAt = time.Now()
	_, err := r.dbClient.Exec(ctx, query, company.Name, company.Status, string(company.Settings), company.UpdatedAt, company.ID)
	if err != nil {
		return fmt.Errorf("failed to update company: %w", err)
	}
	return nil
}

func (r *CompanyRepository) Delete(ctx context.Context, id string) error {
	query := `DELETE FROM tenants.companies WHERE id = $1`
	_, err := r.dbClient.Exec(ctx, query, id)
	if err != nil {
		return fmt.Errorf("failed to delete company: %w", err)
	}
	return nil
}

func (r *CompanyRepository) Count(ctx context.Context, userID string, search string) (int64, error) {
	query := `SELECT COUNT(*) FROM tenants.companies WHERE owner_id = $1`
	args := []interface{}{userID}

	if search != "" {
		query += " AND name ILIKE $2"
		args = append(args, "%"+search+"%")
	}

	var count int64
	err := r.dbClient.QueryRowContext(ctx, query, args...).Scan(&count)
	if err != nil {
		return 0, fmt.Errorf("failed to count companies: %w", err)
	}
	return count, nil
}