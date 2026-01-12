package services

import (
	"context"
	"database/sql"
	"time"

	"companies-config/internal/domain"
	"companies-config/internal/repositories"
	apperrors "companies-config/pkg/errors"

	"github.com/google/uuid"
	"go.uber.org/zap"
)

type MemberService interface {
	AddMember(ctx context.Context, companyID uuid.UUID, userID, email, displayName, invitedBy string) (*domain.CompanyMember, error)
	GetMembers(ctx context.Context, companyID uuid.UUID, page, limit int, search string) ([]*domain.CompanyMember, int64, error)
	UpdateMember(ctx context.Context, memberID uuid.UUID, displayName, status string, requesterID string) (*domain.CompanyMember, error)
	RemoveMember(ctx context.Context, memberID uuid.UUID, requesterID string) error
}

type memberService struct {
	memberRepo  repositories.MemberRepository
	companyRepo repositories.CompanyRepository
	logger      *zap.Logger
}

func NewMemberService(memberRepo repositories.MemberRepository, companyRepo repositories.CompanyRepository, logger *zap.Logger) MemberService {
	return &memberService{
		memberRepo:  memberRepo,
		companyRepo: companyRepo,
		logger:      logger,
	}
}

func (s *memberService) AddMember(ctx context.Context, companyID uuid.UUID, userID, email, displayName, invitedBy string) (*domain.CompanyMember, error) {
	company, err := s.companyRepo.GetByID(ctx, companyID)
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

	exists, err := s.memberRepo.ExistsByCompanyAndUser(ctx, companyID, userID)
	if err != nil {
		return nil, err
	}
	if exists {
		return nil, apperrors.ErrMemberExists
	}

	member := &domain.CompanyMember{
		CompanyID:   companyID,
		UserID:      userID,
		Email:       email,
		DisplayName: displayName,
		Status:      "active",
		InvitedBy:   invitedBy,
		InvitedAt:   sql.NullTime{Time: time.Now(), Valid: true},
	}

	if err := s.memberRepo.Create(ctx, member); err != nil {
		s.logger.Error("failed to add member", zap.Error(err))
		return nil, err
	}

	s.logger.Info("member added", zap.String("company_id", companyID.String()), zap.String("member_id", member.ID.String()), zap.String("owner_id", company.OwnerID))
	return member, nil
}

func (s *memberService) GetMembers(ctx context.Context, companyID uuid.UUID, page, limit int, search string) ([]*domain.CompanyMember, int64, error) {
	return s.memberRepo.GetByCompanyID(ctx, companyID, page, limit, search)
}

func (s *memberService) UpdateMember(ctx context.Context, memberID uuid.UUID, displayName, status string, requesterID string) (*domain.CompanyMember, error) {
	member, err := s.memberRepo.GetByID(ctx, memberID)
	if err != nil {
		return nil, err
	}

	isOwner, err := s.companyRepo.CheckOwnership(ctx, member.CompanyID, requesterID)
	if err != nil {
		return nil, err
	}
	if !isOwner {
		return nil, apperrors.ErrNotCompanyOwner
	}

	if displayName != "" {
		member.DisplayName = displayName
	}
	if status != "" {
		member.Status = status
	}

	if err := s.memberRepo.Update(ctx, member); err != nil {
		s.logger.Error("failed to update member", zap.Error(err))
		return nil, err
	}

	s.logger.Info("member updated", zap.String("member_id", memberID.String()))
	return member, nil
}

func (s *memberService) RemoveMember(ctx context.Context, memberID uuid.UUID, requesterID string) error {
	member, err := s.memberRepo.GetByID(ctx, memberID)
	if err != nil {
		return err
	}

	isOwner, err := s.companyRepo.CheckOwnership(ctx, member.CompanyID, requesterID)
	if err != nil {
		return err
	}
	if !isOwner {
		return apperrors.ErrNotCompanyOwner
	}

	if err := s.memberRepo.Delete(ctx, memberID); err != nil {
		s.logger.Error("failed to remove member", zap.Error(err))
		return err
	}

	s.logger.Info("member removed", zap.String("member_id", memberID.String()))
	return nil
}
