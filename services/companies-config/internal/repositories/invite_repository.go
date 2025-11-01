package repositories

import (
	"context"
	"database/sql"
	"fmt"
	"persons-config/internal/models"
)

type InviteRepository struct {
	dbClient *DatabaseClient
}

func NewInviteRepository(dbClient *DatabaseClient) *InviteRepository {
	return &InviteRepository{
		dbClient: dbClient,
	}
}

func (r *InviteRepository) Create(ctx context.Context, invite *models.CompanyInvite) error {
	query := `
		INSERT INTO tenants.company_invites (company_id, email, invited_by, invite_token, status, expires_at)
		VALUES ($1, $2, $3, $4, $5, $6)
		RETURNING id, created_at
	`
	err := r.dbClient.QueryRowContext(ctx, query, invite.CompanyID, invite.Email, invite.InvitedBy, invite.InviteToken, invite.Status, invite.ExpiresAt).Scan(&invite.ID, &invite.CreatedAt)
	if err != nil {
		return fmt.Errorf("failed to create invite: %w", err)
	}
	return nil
}

func (r *InviteRepository) List(ctx context.Context, companyID string, page, limit int, status string) ([]models.CompanyInvite, error) {
	offset := (page - 1) * limit
	query := `
		SELECT id, company_id, email, invited_by, invite_token, status, expires_at, accepted_at, created_at
		FROM tenants.company_invites
		WHERE company_id = $1
	`
	args := []interface{}{companyID}

	if status != "" {
		query += " AND status = $2"
		args = append(args, status)
	}

	query += " ORDER BY created_at DESC LIMIT $" + fmt.Sprint(len(args)+1) + " OFFSET $" + fmt.Sprint(len(args)+2)
	args = append(args, limit, offset)

	rows, err := r.dbClient.Query(ctx, query, args...)
	if err != nil {
		return nil, fmt.Errorf("failed to query invites: %w", err)
	}
	defer rows.Close()

	invites := make([]models.CompanyInvite, 0)
	for rows.Next() {
		var invite models.CompanyInvite
		var acceptedAt sql.NullTime
		if err := rows.Scan(&invite.ID, &invite.CompanyID, &invite.Email, &invite.InvitedBy, &invite.InviteToken, &invite.Status, &invite.ExpiresAt, &acceptedAt, &invite.CreatedAt); err != nil {
			return nil, fmt.Errorf("failed to scan invite: %w", err)
		}
		if acceptedAt.Valid {
			invite.AcceptedAt = acceptedAt.Time
		}
		invites = append(invites, invite)
	}

	return invites, nil
}

func (r *InviteRepository) GetByID(ctx context.Context, id string) (*models.CompanyInvite, error) {
	query := `
		SELECT id, company_id, email, invited_by, invite_token, status, expires_at, accepted_at, created_at
		FROM tenants.company_invites
		WHERE id = $1
	`
	var invite models.CompanyInvite
	var acceptedAt sql.NullTime
	err := r.dbClient.QueryRowContext(ctx, query, id).Scan(&invite.ID, &invite.CompanyID, &invite.Email, &invite.InvitedBy, &invite.InviteToken, &invite.Status, &invite.ExpiresAt, &acceptedAt, &invite.CreatedAt)
	if err != nil {
		if err == sql.ErrNoRows {
			return nil, fmt.Errorf("invite not found")
		}
		return nil, fmt.Errorf("failed to query invite: %w", err)
	}
	if acceptedAt.Valid {
		invite.AcceptedAt = acceptedAt.Time
	}
	return &invite, nil
}

func (r *InviteRepository) GetByToken(ctx context.Context, token string) (*models.CompanyInvite, error) {
	query := `
		SELECT id, company_id, email, invited_by, invite_token, status, expires_at, accepted_at, created_at
		FROM tenants.company_invites
		WHERE invite_token = $1
	`
	var invite models.CompanyInvite
	var acceptedAt sql.NullTime
	err := r.dbClient.QueryRowContext(ctx, query, token).Scan(&invite.ID, &invite.CompanyID, &invite.Email, &invite.InvitedBy, &invite.InviteToken, &invite.Status, &invite.ExpiresAt, &acceptedAt, &invite.CreatedAt)
	if err != nil {
		if err == sql.ErrNoRows {
			return nil, fmt.Errorf("invite not found")
		}
		return nil, fmt.Errorf("failed to query invite: %w", err)
	}
	if acceptedAt.Valid {
		invite.AcceptedAt = acceptedAt.Time
	}
	return &invite, nil
}

func (r *InviteRepository) Update(ctx context.Context, invite *models.CompanyInvite) error {
	query := `
		UPDATE tenants.company_invites
		SET status = $1, accepted_at = $2
		WHERE id = $3
	`
	_, err := r.dbClient.Exec(ctx, query, invite.Status, invite.AcceptedAt, invite.ID)
	if err != nil {
		return fmt.Errorf("failed to update invite: %w", err)
	}
	return nil
}

func (r *InviteRepository) Delete(ctx context.Context, id string) error {
	query := `DELETE FROM tenants.company_invites WHERE id = $1`
	_, err := r.dbClient.Exec(ctx, query, id)
	if err != nil {
		return fmt.Errorf("failed to delete invite: %w", err)
	}
	return nil
}

func (r *InviteRepository) Count(ctx context.Context, companyID string, status string) (int64, error) {
	query := `SELECT COUNT(*) FROM tenants.company_invites WHERE company_id = $1`
	args := []interface{}{companyID}

	if status != "" {
		query += " AND status = $2"
		args = append(args, status)
	}

	var count int64
	err := r.dbClient.QueryRowContext(ctx, query, args...).Scan(&count)
	if err != nil {
		return 0, fmt.Errorf("failed to count invites: %w", err)
	}
	return count, nil
}