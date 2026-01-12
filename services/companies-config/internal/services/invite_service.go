package services

import (
	"context"
	"crypto/rand"
	"database/sql"
	"encoding/hex"
	"time"

	"companies-config/internal/config"
	"companies-config/internal/domain"
	"companies-config/internal/repositories"
	apperrors "companies-config/pkg/errors"

	"github.com/google/uuid"
	"go.uber.org/zap"
)

type InviteService interface {
	CreateInvite(ctx context.Context, companyID uuid.UUID, email, invitedBy string) (*domain.CompanyInvite, error)
	GetInvites(ctx context.Context, companyID uuid.UUID, page, limit int, status string) ([]*domain.CompanyInvite, int64, error)
	AcceptInvite(ctx context.Context, token, userID string) error
	RevokeInvite(ctx context.Context, inviteID uuid.UUID, requesterID string) error
	GetUserInvites(ctx context.Context, email, status string) ([]*domain.CompanyInvite, error)
	AcceptInviteByID(ctx context.Context, inviteID uuid.UUID, userID, email string) error
	DeclineInvite(ctx context.Context, inviteID uuid.UUID, userEmail string) error
}

type inviteService struct {
	inviteRepo  repositories.InviteRepository
	memberRepo  repositories.MemberRepository
	companyRepo repositories.CompanyRepository
	cfg         *config.Config
	logger      *zap.Logger
}

func NewInviteService(inviteRepo repositories.InviteRepository, memberRepo repositories.MemberRepository, companyRepo repositories.CompanyRepository, cfg *config.Config, logger *zap.Logger) InviteService {
	return &inviteService{
		inviteRepo:  inviteRepo,
		memberRepo:  memberRepo,
		companyRepo: companyRepo,
		cfg:         cfg,
		logger:      logger,
	}
}

func (s *inviteService) CreateInvite(ctx context.Context, companyID uuid.UUID, email, invitedBy string) (*domain.CompanyInvite, error) {
	_, err := s.companyRepo.GetByID(ctx, companyID)
	if err != nil {
		return nil, err
	}

	isOwner, err := s.companyRepo.CheckOwnership(ctx, companyID, invitedBy)
	if err != nil {
		return nil, err
	}
	if !isOwner {
		return nil, apperrors.ErrNotCompanyOwner
	}

	token, err := generateToken(32)
	if err != nil {
		return nil, err
	}

	invite := &domain.CompanyInvite{
		CompanyID:   companyID,
		Email:       email,
		InvitedBy:   invitedBy,
		InviteToken: token,
		Status:      "pending",
		ExpiresAt:   time.Now().Add(s.cfg.GetInviteExpiry()),
	}

	if err := s.inviteRepo.Create(ctx, invite); err != nil {
		s.logger.Error("failed to create invite", zap.Error(err))
		return nil, err
	}

	// TODO: Enviar email de convite
	s.logger.Info("invite created", zap.String("company_id", companyID.String()), zap.String("email", email))
	return invite, nil
}

func (s *inviteService) GetInvites(ctx context.Context, companyID uuid.UUID, page, limit int, status string) ([]*domain.CompanyInvite, int64, error) {
	return s.inviteRepo.GetByCompanyID(ctx, companyID, page, limit, status)
}

func (s *inviteService) GetUserInvites(ctx context.Context, email, status string) ([]*domain.CompanyInvite, error) {
	return s.inviteRepo.GetByEmail(ctx, email, status)
}

func (s *inviteService) AcceptInvite(ctx context.Context, token, userID string) error {
	invite, err := s.inviteRepo.GetByToken(ctx, token)
	if err != nil {
		return err
	}

	if invite.Status != "pending" {
		return apperrors.ErrInvalidToken
	}

	if time.Now().After(invite.ExpiresAt) {
		return apperrors.ErrInviteExpired
	}

	exists, err := s.memberRepo.ExistsByCompanyAndUser(ctx, invite.CompanyID, userID)
	if err != nil {
		return err
	}
	if exists {
		return apperrors.ErrMemberExists
	}

	member := &domain.CompanyMember{
		CompanyID:   invite.CompanyID,
		UserID:      userID,
		Email:       invite.Email,
		Status:      "active",
		InvitedBy:   invite.InvitedBy,
		InvitedAt:   sql.NullTime{Time: invite.CreatedAt, Valid: true},
	}

	if err := s.memberRepo.Create(ctx, member); err != nil {
		s.logger.Error("failed to add member from invite", zap.Error(err))
		return err
	}

	invite.Status = "accepted"
	invite.AcceptedAt = sql.NullTime{Time: time.Now(), Valid: true}
	if err := s.inviteRepo.Update(ctx, invite); err != nil {
		s.logger.Error("failed to update invite status", zap.Error(err))
	}

	s.logger.Info("invite accepted", zap.String("invite_id", invite.ID.String()), zap.String("user_id", userID))
	return nil
}

func (s *inviteService) RevokeInvite(ctx context.Context, inviteID uuid.UUID, requesterID string) error {
	invite, err := s.inviteRepo.GetByID(ctx, inviteID)
	if err != nil {
		return err
	}

	isOwner, err := s.companyRepo.CheckOwnership(ctx, invite.CompanyID, requesterID)
	if err != nil {
		return err
	}
	if !isOwner {
		return apperrors.ErrNotCompanyOwner
	}

	if err := s.inviteRepo.Delete(ctx, inviteID); err != nil {
		s.logger.Error("failed to revoke invite", zap.Error(err))
		return err
	}

	s.logger.Info("invite revoked", zap.String("invite_id", inviteID.String()))
	return nil
}

func generateToken(length int) (string, error) {
	bytes := make([]byte, length)
	if _, err := rand.Read(bytes); err != nil {
		return "", err
	}
	return hex.EncodeToString(bytes), nil
}

func (s *inviteService) AcceptInviteByID(ctx context.Context, inviteID uuid.UUID, userID, email string) error {
	invite, err := s.inviteRepo.GetByID(ctx, inviteID)
	if err != nil {
		return err
	}

	if invite.Email != email {
		return apperrors.ErrUnauthorized
	}

	if invite.Status != "pending" {
		return apperrors.ErrInvalidToken
	}

	if time.Now().After(invite.ExpiresAt) {
		return apperrors.ErrInviteExpired
	}

	exists, err := s.memberRepo.ExistsByCompanyAndUser(ctx, invite.CompanyID, userID)
	if err != nil {
		return err
	}
	if exists {
		return apperrors.ErrMemberExists
	}

	member := &domain.CompanyMember{
		CompanyID: invite.CompanyID,
		UserID:    userID,
		Email:     invite.Email,
		Status:    "active",
		InvitedBy: invite.InvitedBy,
		InvitedAt: sql.NullTime{Time: invite.CreatedAt, Valid: true},
	}

	if err := s.memberRepo.Create(ctx, member); err != nil {
		s.logger.Error("failed to add member from invite", zap.Error(err))
		return err
	}

	invite.Status = "accepted"
	invite.AcceptedAt = sql.NullTime{Time: time.Now(), Valid: true}
	if err := s.inviteRepo.Update(ctx, invite); err != nil {
		s.logger.Error("failed to update invite status", zap.Error(err))
	}

	s.logger.Info("invite accepted by id", zap.String("invite_id", invite.ID.String()), zap.String("user_id", userID))
	return nil
}

func (s *inviteService) DeclineInvite(ctx context.Context, inviteID uuid.UUID, userEmail string) error {
	invite, err := s.inviteRepo.GetByID(ctx, inviteID)
	if err != nil {
		return err
	}

	if invite.Email != userEmail {
		return apperrors.ErrUnauthorized
	}

	if invite.Status != "pending" {
		return apperrors.ErrInvalidToken
	}

	if time.Now().After(invite.ExpiresAt) {
		invite.Status = "expired"
		if err := s.inviteRepo.Update(ctx, invite); err != nil {
			s.logger.Error("failed to update invite status to expired", zap.Error(err), zap.String("invite_id", invite.ID.String()))
		}
		return apperrors.ErrInviteExpired
	}

	invite.Status = "rejected"
	if err := s.inviteRepo.Update(ctx, invite); err != nil {
		s.logger.Error("failed to update invite status to rejected", zap.Error(err))
		return err
	}
	s.logger.Info("invite rejected", zap.String("invite_id", invite.ID.String()), zap.String("email", userEmail))
	return nil
}
