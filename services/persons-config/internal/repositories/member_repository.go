package repositories

import (
	"context"
	"database/sql"
	"fmt"
	"persons-config/internal/models"
	"time"
)

type MemberRepository struct {
	dbClient *DatabaseClient
}

func NewMemberRepository(dbClient *DatabaseClient) *MemberRepository {
	return &MemberRepository{
		dbClient: dbClient,
	}
}

func (r *MemberRepository) List(ctx context.Context, companyID string, page, limit int, search string) ([]models.CompanyMember, error) {
	offset := (page - 1) * limit
	query := `
		SELECT id, company_id, user_id, email, display_name, status, joined_at, invited_by, invited_at, created_at, updated_at
		FROM tenants.company_members
		WHERE company_id = $1
	`
	args := []interface{}{companyID}

	if search != "" {
		query += " AND (email ILIKE $2 OR display_name ILIKE $2)"
		args = append(args, "%"+search+"%")
	}

	query += " ORDER BY created_at DESC LIMIT $" + fmt.Sprint(len(args)+1) + " OFFSET $" + fmt.Sprint(len(args)+2)
	args = append(args, limit, offset)

	rows, err := r.dbClient.Query(ctx, query, args...)
	if err != nil {
		return nil, fmt.Errorf("failed to query members: %w", err)
	}
	defer rows.Close()

	members := make([]models.CompanyMember, 0)
	for rows.Next() {
		var member models.CompanyMember
		if err := rows.Scan(&member.ID, &member.CompanyID, &member.UserID, &member.Email, &member.DisplayName, &member.Status, &member.JoinedAt, &member.InvitedBy, &member.InvitedAt, &member.CreatedAt, &member.UpdatedAt); err != nil {
			return nil, fmt.Errorf("failed to scan member: %w", err)
		}
		members = append(members, member)
	}

	return members, nil
}

func (r *MemberRepository) Create(ctx context.Context, member *models.CompanyMember) error {
	query := `
		INSERT INTO tenants.company_members (company_id, user_id, email, display_name, status, joined_at, invited_by, invited_at)
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
	`
	_, err := r.dbClient.Exec(ctx, query, member.CompanyID, member.UserID, member.Email, member.DisplayName, member.Status, member.JoinedAt, member.InvitedBy, member.InvitedAt)
	if err != nil {
		return fmt.Errorf("failed to create member: %w", err)
	}
	return nil
}

func (r *MemberRepository) GetByID(ctx context.Context, id string) (*models.CompanyMember, error) {
	query := `
		SELECT id, company_id, user_id, email, display_name, status, joined_at, invited_by, invited_at, created_at, updated_at
		FROM tenants.company_members
		WHERE id = $1
	`
	var member models.CompanyMember
	err := r.dbClient.QueryRowContext(ctx, query, id).Scan(&member.ID, &member.CompanyID, &member.UserID, &member.Email, &member.DisplayName, &member.Status, &member.JoinedAt, &member.InvitedBy, &member.InvitedAt, &member.CreatedAt, &member.UpdatedAt)
	if err != nil {
		if err == sql.ErrNoRows {
			return nil, fmt.Errorf("member not found")
		}
		return nil, fmt.Errorf("failed to query member: %w", err)
	}
	return &member, nil
}

func (r *MemberRepository) GetByUserIDAndCompany(ctx context.Context, userID, companyID string) (*models.CompanyMember, error) {
	query := `
		SELECT id, company_id, user_id, email, display_name, status, joined_at, invited_by, invited_at, created_at, updated_at
		FROM tenants.company_members
		WHERE user_id = $1 AND company_id = $2
	`
	var member models.CompanyMember
	err := r.dbClient.QueryRowContext(ctx, query, userID, companyID).Scan(&member.ID, &member.CompanyID, &member.UserID, &member.Email, &member.DisplayName, &member.Status, &member.JoinedAt, &member.InvitedBy, &member.InvitedAt, &member.CreatedAt, &member.UpdatedAt)
	if err != nil {
		if err == sql.ErrNoRows {
			return nil, fmt.Errorf("member not found")
		}
		return nil, fmt.Errorf("failed to query member: %w", err)
	}
	return &member, nil
}

func (r *MemberRepository) Update(ctx context.Context, member *models.CompanyMember) error {
	query := `
		UPDATE tenants.company_members
		SET display_name = $1, status = $2, updated_at = $3
		WHERE id = $4
	`
	member.UpdatedAt = time.Now()
	_, err := r.dbClient.Exec(ctx, query, member.DisplayName, member.Status, member.UpdatedAt, member.ID)
	if err != nil {
		return fmt.Errorf("failed to update member: %w", err)
	}
	return nil
}

func (r *MemberRepository) Delete(ctx context.Context, id string) error {
	query := `DELETE FROM tenants.company_members WHERE id = $1`
	_, err := r.dbClient.Exec(ctx, query, id)
	if err != nil {
		return fmt.Errorf("failed to delete member: %w", err)
	}
	return nil
}

func (r *MemberRepository) Count(ctx context.Context, companyID string, search string) (int64, error) {
	query := `SELECT COUNT(*) FROM tenants.company_members WHERE company_id = $1`
	args := []interface{}{companyID}

	if search != "" {
		query += " AND (email ILIKE $2 OR display_name ILIKE $2)"
		args = append(args, "%"+search+"%")
	}

	var count int64
	err := r.dbClient.QueryRowContext(ctx, query, args...).Scan(&count)
	if err != nil {
		return 0, fmt.Errorf("failed to count members: %w", err)
	}
	return count, nil
}