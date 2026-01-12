package services

import (
	"context"
	"database/sql"
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"time"

	"companies-config/internal/config"
	"companies-config/internal/domain"
	"companies-config/internal/repositories"
	apperrors "companies-config/pkg/errors"

	"github.com/google/uuid"
	"go.uber.org/zap"
)

type CompanyService interface {
	CreateCompany(ctx context.Context, name, ownerID, ownerEmail string) (*domain.Company, error)
	GetCompany(ctx context.Context, id uuid.UUID, requesterID string) (*domain.Company, error)
	UpdateCompany(ctx context.Context, id uuid.UUID, name string, settings domain.Settings, awiseToken string, awiseBranch string, awiseDisconnect bool, requesterID string) (*domain.Company, error)
	DeleteCompany(ctx context.Context, id uuid.UUID, requesterID string) error
	GetUserCompanies(ctx context.Context, ownerID string) ([]*domain.Company, error)
}

type companyService struct {
	companyRepo repositories.CompanyRepository
	memberRepo  repositories.MemberRepository
	cfg         *config.Config
	logger      *zap.Logger
}

func NewCompanyService(companyRepo repositories.CompanyRepository, memberRepo repositories.MemberRepository, cfg *config.Config, logger *zap.Logger) CompanyService {
	return &companyService{
		companyRepo: companyRepo,
		memberRepo:  memberRepo,
		cfg:         cfg,
		logger:      logger,
	}
}

func (s *companyService) CreateCompany(ctx context.Context, name, ownerID, ownerEmail string) (*domain.Company, error) {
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

	if s.memberRepo != nil {
		member := &domain.CompanyMember{
			CompanyID:   company.ID,
			UserID:      ownerID,
			Email:       ownerEmail,
			DisplayName: "",
			Status:      "active",
		}
		if err := s.memberRepo.Create(ctx, member); err != nil {
			s.logger.Error("failed to add owner as company member", zap.Error(err), zap.String("company_id", company.ID.String()), zap.String("owner_id", ownerID))
		} else {
			s.logger.Info("owner added as member", zap.String("company_id", company.ID.String()), zap.String("member_id", member.ID.String()))
		}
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

func (s *companyService) UpdateCompany(ctx context.Context, id uuid.UUID, name string, settings domain.Settings, awiseToken string, awiseBranch string, awiseDisconnect bool, requesterID string) (*domain.Company, error) {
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
	if len(settings) > 0 {
		if company.Settings == nil {
			company.Settings = make(domain.Settings)
		}
		for k, v := range settings {
			company.Settings[k] = v
		}
	}
	if awiseDisconnect {
		company.AwiseAPIToken = sql.NullString{String: "", Valid: false}
		company.AwiseBranch = nil
		company.AwiseCompany = nil
		if company.Settings != nil {
			delete(company.Settings, "awise_branches")
			delete(company.Settings, "awise_processing")
		}
	}
	if awiseToken != "" && !awiseDisconnect {
		company.AwiseAPIToken = sqlNullString(awiseToken)
		if company.Settings == nil {
			company.Settings = make(domain.Settings)
		}
		company.Settings["awise_processing"] = true
	}
	if awiseBranch != "" && !awiseDisconnect {
		company.AwiseBranch = &awiseBranch
		if company.Settings != nil {
			delete(company.Settings, "awise_processing")
		}
	}

	if err := s.companyRepo.Update(ctx, company); err != nil {
		s.logger.Error("failed to update company", zap.Error(err))
		return nil, err
	}

	if awiseToken != "" && !awiseDisconnect {
		awiseCompanyID, branchIDs, fetchErr := s.fetchAwiseCompanyAndBranches(ctx, awiseToken)
		if fetchErr != nil {
			s.logger.Warn("failed to fetch awise data", zap.Error(fetchErr))
		} else {
			if awiseCompanyID != "" {
				company.AwiseCompany = &awiseCompanyID
			}
			if len(branchIDs) == 1 {
				b := branchIDs[0]
				company.AwiseBranch = &b
				if company.Settings != nil {
					delete(company.Settings, "awise_branches")
				}
			} else if len(branchIDs) > 1 {
				if company.Settings == nil {
					company.Settings = make(domain.Settings)
				}
				company.Settings["awise_branches"] = branchIDs
			}
			if company.Settings != nil {
				delete(company.Settings, "awise_processing")
			}
			if err := s.companyRepo.Update(ctx, company); err != nil {
				s.logger.Error("failed to persist awise data", zap.Error(err))
				return nil, err
			}
		}
	}

	s.logger.Info("company updated", zap.String("company_id", company.ID.String()))
	return company, nil
}

func sqlNullString(v string) sql.NullString {
	return sql.NullString{String: v, Valid: v != ""}
}

func (s *companyService) fetchAwiseCompanyAndBranches(ctx context.Context, token string) (string, []string, error) {
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, "https://api.useawise.com/companies", nil)
	if err != nil {
		return "", nil, err
	}
	req.Header.Set("Authorization", "Bearer "+token)
	req.Header.Set("Accept", "application/json")

	client := &http.Client{Timeout: 10 * time.Second}
	resp, err := client.Do(req)
	if err != nil {
		return "", nil, err
	}
	defer resp.Body.Close()
	if resp.StatusCode < 200 || resp.StatusCode >= 300 {
		body, _ := io.ReadAll(resp.Body)
		return "", nil, errors.New("awise api error: " + resp.Status + " - " + string(body))
	}

	body, err := io.ReadAll(resp.Body)
	if err != nil {
		return "", nil, err
	}

	var parsed struct {
		Data []struct {
			ID            string `json:"id"`
			Relationships struct {
				Branches struct {
					Data []struct {
						ID   string `json:"id"`
						Type string `json:"type"`
					} `json:"data"`
				} `json:"branches"`
			} `json:"relationships"`
		} `json:"data"`
	}
	if err := json.Unmarshal(body, &parsed); err != nil {
		return "", nil, err
	}

	if len(parsed.Data) == 0 {
		return "", nil, nil
	}
	companyID := parsed.Data[0].ID
	var branchIDs []string
	if parsed.Data[0].Relationships.Branches.Data != nil {
		for _, b := range parsed.Data[0].Relationships.Branches.Data {
			if b.ID != "" {
				branchIDs = append(branchIDs, b.ID)
			}
		}
	}

	return companyID, branchIDs, nil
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

func (s *companyService) GetUserCompanies(ctx context.Context, userID string) ([]*domain.Company, error) {
	ownedCompanies, err := s.companyRepo.GetByOwnerID(ctx, userID)
	if err != nil {
		return nil, err
	}

	memberCompanies, err := s.companyRepo.GetByMemberUserID(ctx, userID)
	if err != nil {
		return nil, err
	}

	companiesMap := make(map[string]*domain.Company)
	
	for _, company := range ownedCompanies {
		companiesMap[company.ID.String()] = company
	}
	
	for _, company := range memberCompanies {
		companiesMap[company.ID.String()] = company
	}

	result := make([]*domain.Company, 0, len(companiesMap))
	for _, company := range companiesMap {
		result = append(result, company)
	}

	return result, nil
}
