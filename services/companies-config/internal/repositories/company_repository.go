package repositories

import (
	"context"
	"time"

	"companies-config/internal/domain"
	apperrors "companies-config/pkg/errors"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

type CompanyRepository interface {
	Create(ctx context.Context, company *domain.Company) error
	GetByID(ctx context.Context, id uuid.UUID) (*domain.Company, error)
	GetByOwnerID(ctx context.Context, ownerID string) ([]*domain.Company, error)
	GetByMemberUserID(ctx context.Context, userID string) ([]*domain.Company, error)
	Update(ctx context.Context, company *domain.Company) error
	Delete(ctx context.Context, id uuid.UUID) error
	CheckOwnership(ctx context.Context, companyID uuid.UUID, ownerID string) (bool, error)
}

type gormCompanyRepository struct {
	db *gorm.DB
}

func NewGormCompanyRepository(db *gorm.DB) CompanyRepository {
	return &gormCompanyRepository{db: db}
}

func (r *gormCompanyRepository) Create(ctx context.Context, company *domain.Company) error {
	return r.db.WithContext(ctx).Create(company).Error
}

func (r *gormCompanyRepository) GetByID(ctx context.Context, id uuid.UUID) (*domain.Company, error) {
	var company domain.Company
	err := r.db.WithContext(ctx).Where("id = ? AND deleted_at IS NULL", id).First(&company).Error
	if err == gorm.ErrRecordNotFound {
		return nil, apperrors.ErrCompanyNotFound
	}
	return &company, err
}

func (r *gormCompanyRepository) GetByOwnerID(ctx context.Context, ownerID string) ([]*domain.Company, error) {
	var companies []*domain.Company
	err := r.db.WithContext(ctx).Where("owner_id = ? AND deleted_at IS NULL", ownerID).Find(&companies).Error
	return companies, err
}

func (r *gormCompanyRepository) GetByMemberUserID(ctx context.Context, userID string) ([]*domain.Company, error) {
	var companies []*domain.Company
	err := r.db.WithContext(ctx).
		Table("tenants.companies AS companies").
		Joins("JOIN tenants.company_members ON companies.id = company_members.company_id").
		Where("company_members.user_id = ? AND company_members.status = 'active' AND companies.deleted_at IS NULL", userID).
		Find(&companies).Error
	return companies, err
}

func (r *gormCompanyRepository) Update(ctx context.Context, company *domain.Company) error {
	return r.db.WithContext(ctx).Save(company).Error
}

func (r *gormCompanyRepository) Delete(ctx context.Context, id uuid.UUID) error {
	return r.db.WithContext(ctx).Model(&domain.Company{}).Where("id = ?", id).Update("deleted_at", time.Now()).Error
}

func (r *gormCompanyRepository) CheckOwnership(ctx context.Context, companyID uuid.UUID, ownerID string) (bool, error) {
	var count int64
	err := r.db.WithContext(ctx).Model(&domain.Company{}).
		Where("id = ? AND owner_id = ? AND deleted_at IS NULL", companyID, ownerID).
		Count(&count).Error
	return count > 0, err
}
