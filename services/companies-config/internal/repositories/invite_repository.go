package repositories

import (
	"context"
	"time"

	"companies-config/internal/domain"
	apperrors "companies-config/pkg/errors"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

type InviteRepository interface {
	Create(ctx context.Context, invite *domain.CompanyInvite) error
	GetByID(ctx context.Context, id uuid.UUID) (*domain.CompanyInvite, error)
	GetByToken(ctx context.Context, token string) (*domain.CompanyInvite, error)
	GetByCompanyID(ctx context.Context, companyID uuid.UUID, page, limit int, status string) ([]*domain.CompanyInvite, int64, error)
	GetByEmail(ctx context.Context, email string, status string) ([]*domain.CompanyInvite, error)
	Update(ctx context.Context, invite *domain.CompanyInvite) error
	Delete(ctx context.Context, id uuid.UUID) error
	DeleteExpired(ctx context.Context) error
}

type gormInviteRepository struct {
	db *gorm.DB
}

func NewGormInviteRepository(db *gorm.DB) InviteRepository {
	return &gormInviteRepository{db: db}
}

func (r *gormInviteRepository) Create(ctx context.Context, invite *domain.CompanyInvite) error {
	return r.db.WithContext(ctx).Create(invite).Error
}

func (r *gormInviteRepository) GetByID(ctx context.Context, id uuid.UUID) (*domain.CompanyInvite, error) {
	var invite domain.CompanyInvite
	err := r.db.WithContext(ctx).Where("id = ?", id).First(&invite).Error
	if err == gorm.ErrRecordNotFound {
		return nil, apperrors.ErrInviteNotFound
	}
	return &invite, err
}

func (r *gormInviteRepository) GetByToken(ctx context.Context, token string) (*domain.CompanyInvite, error) {
	var invite domain.CompanyInvite
	err := r.db.WithContext(ctx).Where("invite_token = ?", token).First(&invite).Error
	if err == gorm.ErrRecordNotFound {
		return nil, apperrors.ErrInviteNotFound
	}
	return &invite, err
}

func (r *gormInviteRepository) GetByCompanyID(ctx context.Context, companyID uuid.UUID, page, limit int, status string) ([]*domain.CompanyInvite, int64, error) {
	var invites []*domain.CompanyInvite
	var total int64

	query := r.db.WithContext(ctx).Model(&domain.CompanyInvite{}).Where("company_id = ?", companyID)

	if status != "" {
		query = query.Where("status = ?", status)
	}

	if err := query.Count(&total).Error; err != nil {
		return nil, 0, err
	}

	offset := (page - 1) * limit
	err := query.Offset(offset).Limit(limit).Order("created_at DESC").Find(&invites).Error
	return invites, total, err
}

func (r *gormInviteRepository) Update(ctx context.Context, invite *domain.CompanyInvite) error {
	return r.db.WithContext(ctx).Save(invite).Error
}

func (r *gormInviteRepository) GetByEmail(ctx context.Context, email string, status string) ([]*domain.CompanyInvite, error) {
	var invites []*domain.CompanyInvite
	query := r.db.WithContext(ctx).Model(&domain.CompanyInvite{}).Where("email = ?", email)
	if status != "" {
		query = query.Where("status = ?", status)
	}
	err := query.Order("created_at DESC").Find(&invites).Error
	if err != nil {
		return nil, err
	}
	return invites, nil
}

func (r *gormInviteRepository) Delete(ctx context.Context, id uuid.UUID) error {
	return r.db.WithContext(ctx).Delete(&domain.CompanyInvite{}, id).Error
}

func (r *gormInviteRepository) DeleteExpired(ctx context.Context) error {
	return r.db.WithContext(ctx).Where("expires_at < ? AND status = 'pending'", time.Now()).
		Update("status", "expired").Error
}
