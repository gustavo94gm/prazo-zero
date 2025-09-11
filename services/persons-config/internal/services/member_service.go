package services

import (
	"context"
	"fmt"
	"time"

	"github.com/google/uuid"
	"go.uber.org/zap"

	"persons-config/internal/logger"
	"persons-config/internal/models"
	"persons-config/internal/repositories"
)

type MemberService struct {
	memberRepo  *repositories.MemberRepository
	companyRepo *repositories.CompanyRepository
}

func NewMemberService(memberRepo *repositories.MemberRepository, companyRepo *repositories.CompanyRepository) *MemberService {
	return &MemberService{
		memberRepo:  memberRepo,
		companyRepo: companyRepo,
	}
}

func (s *MemberService) ListMembers(ctx context.Context, companyID string, page, limit int, search string) ([]models.CompanyMember, error) {
	logger.Info("Listing members", zap.String("company_id", companyID), zap.Int("page", page), zap.Int("limit", limit), zap.String("search", search))
	if page <= 0 {
		page = 1
	}
	if limit <= 0 {
		limit = 10
	}
	if limit > 100 {
		limit = 100
	}

	members, err := s.memberRepo.List(ctx, companyID, page, limit, search)
	if err != nil {
		logger.Error("Failed to list members", zap.Error(err))
		return nil, fmt.Errorf("failed to list members: %w", err)
	}

	logger.Info("Successfully listed members", zap.Int("count", len(members)))
	return members, nil
}
func (s *MemberService) Count(ctx context.Context, companyID string, search string) (int64, error) {
	logger.Info("Counting members", zap.String("company_id", companyID), zap.String("search", search))
	count, err := s.memberRepo.Count(ctx, companyID, search)
	if err != nil {
		logger.Error("Failed to count members", zap.Error(err))
		return 0, err
	}
	logger.Info("Successfully counted members", zap.Int64("count", count))
	return count, nil
}

func (s *MemberService) AddMember(ctx context.Context, companyID, userID, email, displayName string) (models.CompanyMember, error) {
	logger.Info("Adding member", zap.String("company_id", companyID), zap.String("user_id", userID), zap.String("email", email))
	companyUUID, err := uuid.Parse(companyID)
	if err != nil {
		return models.CompanyMember{}, fmt.Errorf("invalid company ID: %w", err)
	}

	member := &models.CompanyMember{
		CompanyID:   companyUUID,
		UserID:      userID,
		Email:       email,
		DisplayName: displayName,
		Status:      "active",
		JoinedAt:    time.Now(),
	}

	if err := s.memberRepo.Create(ctx, member); err != nil {
		logger.Error("Failed to add member", zap.Error(err))
		return models.CompanyMember{}, fmt.Errorf("failed to add member: %w", err)
	}

	createdMember, err := s.memberRepo.GetByID(ctx, member.ID.String())
	if err != nil {
		logger.Error("Failed to retrieve created member", zap.Error(err))
		return models.CompanyMember{}, fmt.Errorf("failed to retrieve created member: %w", err)
	}

	logger.Info("Successfully added member", zap.String("member_id", createdMember.ID.String()))
	return *createdMember, nil
}

func (s *MemberService) UpdateMember(ctx context.Context, companyID, memberID string, updates map[string]interface{}) (models.CompanyMember, error) {
	logger.Info("Updating member", zap.String("company_id", companyID), zap.String("member_id", memberID))
	member, err := s.memberRepo.GetByID(ctx, memberID)
	if err != nil {
		logger.Error("Failed to get member for update", zap.Error(err))
		return models.CompanyMember{}, fmt.Errorf("failed to get member: %w", err)
	}

	if member.CompanyID.String() != companyID {
		return models.CompanyMember{}, fmt.Errorf("member does not belong to the specified company")
	}

	if displayName, ok := updates["display_name"]; ok {
		if displayNameStr, ok := displayName.(string); ok {
			member.DisplayName = displayNameStr
		}
	}

	if status, ok := updates["status"]; ok {
		if statusStr, ok := status.(string); ok {
			member.Status = statusStr
		}
	}

	if err := s.memberRepo.Update(ctx, member); err != nil {
		logger.Error("Failed to update member", zap.Error(err))
		return models.CompanyMember{}, fmt.Errorf("failed to update member: %w", err)
	}

	updatedMember, err := s.memberRepo.GetByID(ctx, memberID)
	if err != nil {
		logger.Error("Failed to retrieve updated member", zap.Error(err))
		return models.CompanyMember{}, fmt.Errorf("failed to retrieve updated member: %w", err)
	}

	logger.Info("Successfully updated member", zap.String("member_id", updatedMember.ID.String()))
	return *updatedMember, nil
}

func (s *MemberService) RemoveMember(ctx context.Context, companyID, memberID string) error {
	logger.Info("Removing member", zap.String("company_id", companyID), zap.String("member_id", memberID))
	member, err := s.memberRepo.GetByID(ctx, memberID)
	if err != nil {
		logger.Error("Failed to get member for removal", zap.Error(err))
		return fmt.Errorf("failed to get member: %w", err)
	}

	if member.CompanyID.String() != companyID {
		return fmt.Errorf("member does not belong to the specified company")
	}

	if err := s.memberRepo.Delete(ctx, memberID); err != nil {
		logger.Error("Failed to remove member", zap.Error(err))
		return fmt.Errorf("failed to remove member: %w", err)
	}

	logger.Info("Successfully removed member", zap.String("member_id", memberID))
	return nil
}

func (s *MemberService) GetByUserIDAndCompany(ctx context.Context, userID string, companyID string) (*models.CompanyMember, error) {
	logger.Info("Getting member by user and company", zap.String("user_id", userID), zap.String("company_id", companyID))
	member, err := s.memberRepo.GetByUserIDAndCompany(ctx, userID, companyID)
	if err != nil {
		logger.Error("Failed to get member by user and company", zap.Error(err))
		return nil, err
	}
	logger.Info("Successfully retrieved member by user and company", zap.String("member_id", member.ID.String()))
	return member, nil
}