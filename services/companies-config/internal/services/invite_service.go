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

type InviteService struct {
	inviteRepo  *repositories.InviteRepository
	memberRepo  *repositories.MemberRepository
	companyRepo *repositories.CompanyRepository
}

func NewInviteService(inviteRepo *repositories.InviteRepository, memberRepo *repositories.MemberRepository, companyRepo *repositories.CompanyRepository) *InviteService {
	return &InviteService{
		inviteRepo:  inviteRepo,
		memberRepo:  memberRepo,
		companyRepo: companyRepo,
	}
}

func (s *InviteService) CreateInvite(ctx context.Context, companyID, email, invitedBy string, expiryHours int) (models.CompanyInvite, error) {
	logger.Info("Creating invite", zap.String("company_id", companyID), zap.String("email", email), zap.String("invited_by", invitedBy))
	companyUUID, err := uuid.Parse(companyID)
	if err != nil {
		return models.CompanyInvite{}, fmt.Errorf("invalid company ID: %w", err)
	}

	inviteToken := uuid.New().String()
	expiresAt := time.Now().Add(time.Duration(expiryHours) * time.Hour)

	invite := &models.CompanyInvite{
		CompanyID:   companyUUID,
		Email:       email,
		InvitedBy:   invitedBy,
		InviteToken: inviteToken,
		Status:      "pending",
		ExpiresAt:   expiresAt,
	}

	if err := s.inviteRepo.Create(ctx, invite); err != nil {
		logger.Error("Failed to create invite", zap.Error(err))
		return models.CompanyInvite{}, fmt.Errorf("failed to create invite: %w", err)
	}

	createdInvite, err := s.inviteRepo.GetByID(ctx, invite.ID.String())
	if err != nil {
		logger.Error("Failed to retrieve created invite", zap.Error(err))
		return models.CompanyInvite{}, fmt.Errorf("failed to retrieve created invite: %w", err)
	}

	logger.Info("Successfully created invite", zap.String("invite_id", createdInvite.ID.String()))
	return *createdInvite, nil
}

func (s *InviteService) ListInvites(ctx context.Context, companyID string, page, limit int, status string) ([]models.CompanyInvite, error) {
	logger.Info("Listing invites", zap.String("company_id", companyID), zap.Int("page", page), zap.Int("limit", limit), zap.String("status", status))
	if page <= 0 {
		page = 1
	}
	if limit <= 0 {
		limit = 10
	}
	if limit > 100 {
		limit = 100
	}

	invites, err := s.inviteRepo.List(ctx, companyID, page, limit, status)
	if err != nil {
		logger.Error("Failed to list invites", zap.Error(err))
		return nil, fmt.Errorf("failed to list invites: %w", err)
	}

	logger.Info("Successfully listed invites", zap.Int("count", len(invites)))
	return invites, nil
}

func (s *InviteService) Count(ctx context.Context, companyID string, status string) (int64, error) {
	logger.Info("Counting invites", zap.String("company_id", companyID), zap.String("status", status))
	count, err := s.inviteRepo.Count(ctx, companyID, status)
	if err != nil {
		logger.Error("Failed to count invites", zap.Error(err))
		return 0, err
	}
	logger.Info("Successfully counted invites", zap.Int64("count", count))
	return count, nil
}

func (s *InviteService) RevokeInvite(ctx context.Context, companyID, inviteID string) error {
	logger.Info("Revoking invite", zap.String("company_id", companyID), zap.String("invite_id", inviteID))
	invite, err := s.inviteRepo.GetByID(ctx, inviteID)
	if err != nil {
		logger.Error("Failed to get invite for revocation", zap.Error(err))
		return fmt.Errorf("failed to get invite: %w", err)
	}

	if invite.CompanyID.String() != companyID {
		return fmt.Errorf("invite does not belong to the specified company")
	}

	invite.Status = "revoked"
	if err := s.inviteRepo.Update(ctx, invite); err != nil {
		logger.Error("Failed to revoke invite", zap.Error(err))
		return fmt.Errorf("failed to revoke invite: %w", err)
	}

	logger.Info("Successfully revoked invite", zap.String("invite_id", inviteID))
	return nil
}

func (s *InviteService) GetInviteByToken(ctx context.Context, token string) (models.CompanyInvite, error) {
	logger.Info("Getting invite by token", zap.String("token", token))
	invitePtr, err := s.inviteRepo.GetByToken(ctx, token)
	if err != nil {
		logger.Error("Failed to get invite by token", zap.Error(err))
		return models.CompanyInvite{}, fmt.Errorf("failed to get invite: %w", err)
	}

	invite := *invitePtr

	if invite.ExpiresAt.Before(time.Now()) {
		invite.Status = "expired"
		if err := s.inviteRepo.Update(ctx, &invite); err != nil {
			logger.Error("Failed to update expired invite", zap.Error(err))
			return models.CompanyInvite{}, fmt.Errorf("failed to update expired invite: %w", err)
		}
		return models.CompanyInvite{}, fmt.Errorf("invite has expired")
	}

	if invite.Status == "accepted" {
		return models.CompanyInvite{}, fmt.Errorf("invite has already been accepted")
	}

	logger.Info("Successfully retrieved invite by token", zap.String("invite_id", invite.ID.String()))
	return invite, nil
}

func (s *InviteService) AcceptInvite(ctx context.Context, token, userID string) (models.CompanyInvite, error) {
	logger.Info("Accepting invite", zap.String("token", token), zap.String("user_id", userID))
	invitePtr, err := s.inviteRepo.GetByToken(ctx, token)
	if err != nil {
		logger.Error("Failed to get invite for acceptance", zap.Error(err))
		return models.CompanyInvite{}, fmt.Errorf("failed to get invite: %w", err)
	}

	invite := *invitePtr

	if invite.ExpiresAt.Before(time.Now()) {
		invite.Status = "expired"
		if err := s.inviteRepo.Update(ctx, &invite); err != nil {
			logger.Error("Failed to update expired invite", zap.Error(err))
			return models.CompanyInvite{}, fmt.Errorf("failed to update expired invite: %w", err)
		}
		return models.CompanyInvite{}, fmt.Errorf("invite has expired")
	}

	if invite.Status == "accepted" {
		return models.CompanyInvite{}, fmt.Errorf("invite has already been accepted")
	}

	member := &models.CompanyMember{
		CompanyID:   invite.CompanyID,
		UserID:      userID,
		Email:       invite.Email,
		DisplayName: "",
		Status:      "active",
		JoinedAt:    time.Now(),
		InvitedBy:   invite.InvitedBy,
		InvitedAt:   invite.CreatedAt,
	}

	if err := s.memberRepo.Create(ctx, member); err != nil {
		logger.Error("Failed to add member from invite", zap.Error(err))
		return models.CompanyInvite{}, fmt.Errorf("failed to add member: %w", err)
	}

	invite.Status = "accepted"
	invite.AcceptedAt = time.Now()
	if err := s.inviteRepo.Update(ctx, &invite); err != nil {
		logger.Error("Failed to update accepted invite", zap.Error(err))
		return models.CompanyInvite{}, fmt.Errorf("failed to update invite: %w", err)
	}

	logger.Info("Successfully accepted invite", zap.String("invite_id", invite.ID.String()), zap.String("user_id", userID))
	return invite, nil
}