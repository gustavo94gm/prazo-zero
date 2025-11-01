package services

import (
	"context"
	"fmt"

	"persons-config/internal/logger"
	"persons-config/internal/models"
	"persons-config/internal/repositories"

	"go.uber.org/zap"
)

type CompanyService struct {
	companyRepo *repositories.CompanyRepository
}

func NewCompanyService(companyRepo *repositories.CompanyRepository) *CompanyService {
	return &CompanyService{
		companyRepo: companyRepo,
	}
}

func (s *CompanyService) ListCompanies(ctx context.Context, userID string, page, limit int, search string) ([]models.Company, error) {
	logger.Info("Listing companies", zap.String("user_id", userID), zap.Int("page", page), zap.Int("limit", limit), zap.String("search", search))
	if page <= 0 {
		page = 1
	}
	if limit <= 0 {
		limit = 10
	}
	if limit > 100 {
		limit = 100
	}

	companies, err := s.companyRepo.List(ctx, userID, page, limit, search)
	if err != nil {
		logger.Error("Failed to list companies", zap.Error(err))
		return nil, fmt.Errorf("failed to list companies: %w", err)
	}

	logger.Info("Successfully listed companies", zap.Int("count", len(companies)))
	return companies, nil
}
func (s *CompanyService) Count(ctx context.Context, userID string, search string) (int64, error) {
	logger.Info("Counting companies", zap.String("user_id", userID), zap.String("search", search))
	count, err := s.companyRepo.Count(ctx, userID, search)
	if err != nil {
		logger.Error("Failed to count companies", zap.Error(err))
		return 0, err
	}
	logger.Info("Successfully counted companies", zap.Int64("count", count))
	return count, nil
}

func (s *CompanyService) CreateCompany(ctx context.Context, name, ownerID string) (models.Company, error) {
	logger.Info("Creating company", zap.String("name", name), zap.String("owner_id", ownerID))
	company := &models.Company{
		Name:    name,
		OwnerID: ownerID,
		Status:  "active",
		Settings: []byte("{}"),
	}

	if err := s.companyRepo.Create(ctx, company); err != nil {
		logger.Error("Failed to create company", zap.Error(err))
		return models.Company{}, fmt.Errorf("failed to create company: %w", err)
	}

	createdCompany, err := s.companyRepo.GetByID(ctx, company.ID.String())
	if err != nil {
		logger.Error("Failed to retrieve created company", zap.Error(err))
		return models.Company{}, fmt.Errorf("failed to retrieve created company: %w", err)
	}

	logger.Info("Successfully created company", zap.String("company_id", createdCompany.ID.String()))
	return *createdCompany, nil
}

func (s *CompanyService) GetCompany(ctx context.Context, id string) (models.Company, error) {
	logger.Info("Getting company", zap.String("id", id))
	company, err := s.companyRepo.GetByID(ctx, id)
	if err != nil {
		logger.Error("Failed to get company", zap.Error(err))
		return models.Company{}, fmt.Errorf("failed to get company: %w", err)
	}

	logger.Info("Successfully retrieved company", zap.String("company_id", company.ID.String()))
	return *company, nil
}

func (s *CompanyService) UpdateCompany(ctx context.Context, id string, updates map[string]interface{}) (models.Company, error) {
	logger.Info("Updating company", zap.String("id", id))
	company, err := s.companyRepo.GetByID(ctx, id)
	if err != nil {
		logger.Error("Failed to get company for update", zap.Error(err))
		return models.Company{}, fmt.Errorf("failed to get company: %w", err)
	}

	if name, ok := updates["name"]; ok {
		if nameStr, ok := name.(string); ok {
			company.Name = nameStr
		}
	}

	if status, ok := updates["status"]; ok {
		if statusStr, ok := status.(string); ok {
			company.Status = statusStr
		}
	}

	if settings, ok := updates["settings"]; ok {
		if settingsBytes, ok := settings.([]byte); ok {
			company.Settings = settingsBytes
		}
	}

	if err := s.companyRepo.Update(ctx, company); err != nil {
		logger.Error("Failed to update company", zap.Error(err))
		return models.Company{}, fmt.Errorf("failed to update company: %w", err)
	}

	updatedCompany, err := s.companyRepo.GetByID(ctx, id)
	if err != nil {
		logger.Error("Failed to retrieve updated company", zap.Error(err))
		return models.Company{}, fmt.Errorf("failed to retrieve updated company: %w", err)
	}

	logger.Info("Successfully updated company", zap.String("company_id", updatedCompany.ID.String()))
	return *updatedCompany, nil
}

func (s *CompanyService) DeleteCompany(ctx context.Context, id string) error {
	logger.Info("Deleting company", zap.String("id", id))
	if err := s.companyRepo.Delete(ctx, id); err != nil {
		logger.Error("Failed to delete company", zap.Error(err))
		return fmt.Errorf("failed to delete company: %w", err)
	}

	logger.Info("Successfully deleted company", zap.String("company_id", id))
	return nil
}