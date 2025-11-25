package repositories

import (
	"context"

	"companies-config/internal/domain"
	apperrors "companies-config/pkg/errors"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

type MemberRepository interface {
	Create(ctx context.Context, member *domain.CompanyMember) error
	GetByID(ctx context.Context, id uuid.UUID) (*domain.CompanyMember, error)
	GetByCompanyID(ctx context.Context, companyID uuid.UUID, page, limit int, search string) ([]*domain.CompanyMember, int64, error)
	Update(ctx context.Context, member *domain.CompanyMember) error
	Delete(ctx context.Context, id uuid.UUID) error
	ExistsByCompanyAndUser(ctx context.Context, companyID uuid.UUID, userID string) (bool, error)
	GetByCompanyAndUser(ctx context.Context, companyID uuid.UUID, userID string) (*domain.CompanyMember, error)
}

type gormMemberRepository struct {
	db *gorm.DB
}

func NewGormMemberRepository(db *gorm.DB) MemberRepository {
	return &gormMemberRepository{db: db}
}

func (r *gormMemberRepository) Create(ctx context.Context, member *domain.CompanyMember) error {
	return r.db.WithContext(ctx).Create(member).Error
}

func (r *gormMemberRepository) GetByID(ctx context.Context, id uuid.UUID) (*domain.CompanyMember, error) {
	var member domain.CompanyMember
	err := r.db.WithContext(ctx).Where("id = ?", id).First(&member).Error
	if err == gorm.ErrRecordNotFound {
		return nil, apperrors.ErrMemberNotFound
	}
	return &member, err
}

func (r *gormMemberRepository) GetByCompanyID(ctx context.Context, companyID uuid.UUID, page, limit int, search string) ([]*domain.CompanyMember, int64, error) {
	var members []*domain.CompanyMember
	var total int64

	query := r.db.WithContext(ctx).Model(&domain.CompanyMember{}).Where("company_id = ?", companyID)

	if search != "" {
		query = query.Where("email ILIKE ? OR display_name ILIKE ?", "%"+search+"%", "%"+search+"%")
	}

	if err := query.Count(&total).Error; err != nil {
		return nil, 0, err
	}

	offset := (page - 1) * limit
	err := query.Offset(offset).Limit(limit).Order("created_at DESC").Find(&members).Error
	return members, total, err
}

func (r *gormMemberRepository) Update(ctx context.Context, member *domain.CompanyMember) error {
	return r.db.WithContext(ctx).Save(member).Error
}

func (r *gormMemberRepository) Delete(ctx context.Context, id uuid.UUID) error {
	return r.db.WithContext(ctx).Delete(&domain.CompanyMember{}, id).Error
}

func (r *gormMemberRepository) ExistsByCompanyAndUser(ctx context.Context, companyID uuid.UUID, userID string) (bool, error) {
	var count int64
	err := r.db.WithContext(ctx).Model(&domain.CompanyMember{}).
		Where("company_id = ? AND user_id = ?", companyID, userID).
		Count(&count).Error
	return count > 0, err
}

func (r *gormMemberRepository) GetByCompanyAndUser(ctx context.Context, companyID uuid.UUID, userID string) (*domain.CompanyMember, error) {
	var member domain.CompanyMember
	err := r.db.WithContext(ctx).Where("company_id = ? AND user_id = ?", companyID, userID).First(&member).Error
	if err == gorm.ErrRecordNotFound {
		return nil, apperrors.ErrMemberNotFound
	}
	return &member, err
}
