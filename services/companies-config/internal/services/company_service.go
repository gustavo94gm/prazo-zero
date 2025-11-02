package services

import (
	"context"

	"companies-config/internal/config"
	"companies-config/internal/domain"
	"companies-config/internal/repositories"
	apperrors "companies-config/pkg/errors"

	"github.com/google/uuid"
	"go.uber.org/zap"
)

type CompanyService interface {
	CreateCompany(ctx context.Context, name, ownerID string) (*domain.Company, error)
	GetCompany(ctx context.Context, id uuid.UUID, requesterID string) (*domain.Company, error)
	UpdateCompany(ctx context.Context, id uuid.UUID, name string, settings domain.Settings, requesterID string) (*domain.Company, error)
	DeleteCompany(ctx context.Context, id uuid.UUID, requesterID string) error
	GetUserCompanies(ctx context.Context, ownerID string) ([]*domain.Company, error)
}

type companyService struct {
	companyRepo repositories.CompanyRepository
	cfg         *config.Config
	logger      *zap.Logger
}

func NewCompanyService(companyRepo repositories.CompanyRepository, cfg *config.Config, logger *zap.Logger) CompanyService {
	return &companyService{
		companyRepo: companyRepo,
		cfg:         cfg,
		logger:      logger,
	}
}

func (s *companyService) CreateCompany(ctx context.Context, name, ownerID string) (*domain.Company, error) {
	company := &domain.Company{
		Name:     name,
		OwnerID:  ownerID,
		Status:   "active",
		Settings: make(domain.Settings),
	}

	if err := s.companyRepo.Create(ctx, company); err != nil {
		s.logger.Error("failed to create company", zap.Error(err))
		return nil, err
	}

	s.logger.Info("company created", zap.String("company_id", company.ID.String()), zap.String("owner_id", ownerID))
	return company, nil
}

func (s *companyService) GetCompany(ctx context.Context, id uuid.UUID, requesterID string) (*domain.Company, error) {
	company, err := s.companyRepo.GetByID(ctx, id)
	if err != nil {
		return nil, err
	}

	// Verificar se o usuário tem acesso (é o owner ou membro)
	if company.OwnerID != requesterID {
		// TODO: verificar se é membro
		return nil, apperrors.ErrForbidden
	}

	return company, nil
}

func (s *companyService) UpdateCompany(ctx context.Context, id uuid.UUID, name string, settings domain.Settings, requesterID string) (*domain.Company, error) {
	company, err := s.companyRepo.GetByID(ctx, id)
	if err != nil {
		return nil, err
	}

	if company.OwnerID != requesterID {
		return nil, apperrors.ErrNotCompanyOwner
	}

	if name != "" {
		company.Name = name
	}
	if settings != nil {
		company.Settings = settings
	}

	if err := s.companyRepo.Update(ctx, company); err != nil {
		s.logger.Error("failed to update company", zap.Error(err))
		return nil, err
	}

	s.logger.Info("company updated", zap.String("company_id", company.ID.String()))
	return company, nil
}

func (s *companyService) DeleteCompany(ctx context.Context, id uuid.UUID, requesterID string) error {
	company, err := s.companyRepo.GetByID(ctx, id)
	if err != nil {
		return err
	}

	if company.OwnerID != requesterID {
		return apperrors.ErrNotCompanyOwner
	}

	if err := s.companyRepo.Delete(ctx, id); err != nil {
		s.logger.Error("failed to delete company", zap.Error(err))
		return err
	}

	s.logger.Info("company deleted", zap.String("company_id", id.String()))
	return nil
}

func (s *companyService) GetUserCompanies(ctx context.Context, ownerID string) ([]*domain.Company, error) {
	return s.companyRepo.GetByOwnerID(ctx, ownerID)
}
