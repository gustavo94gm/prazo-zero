package handlers

import (
	"net/http"
	"strconv"
	"time"

	"companies-config/internal/repositories"
	"companies-config/internal/services"
	apperrors "companies-config/pkg/errors"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	"go.uber.org/zap"
)

type InviteHandler struct {
	inviteService services.InviteService
	companyRepo   repositories.CompanyRepository
	memberRepo    repositories.MemberRepository
	logger        *zap.Logger
}

func NewInviteHandler(inviteService services.InviteService, companyRepo repositories.CompanyRepository, memberRepo repositories.MemberRepository, logger *zap.Logger) *InviteHandler {
	return &InviteHandler{
		inviteService: inviteService,
		companyRepo:   companyRepo,
		memberRepo:    memberRepo,
		logger:        logger,
	}
}

type CreateInviteRequest struct {
	Email string `json:"email" binding:"required,email"`
}

func (h *InviteHandler) CreateInvite(c *gin.Context) {
	idParam := c.Param("id")
	companyID, err := uuid.Parse(idParam)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid company ID"})
		return
	}

	var req CreateInviteRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid request body"})
		return
	}

	userID := c.GetString("userID")
	if userID == "" {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "user not authenticated"})
		return
	}

	invite, err := h.inviteService.CreateInvite(c.Request.Context(), companyID, req.Email, userID)
	if err != nil {
		if err == apperrors.ErrCompanyNotFound {
			c.JSON(http.StatusNotFound, gin.H{"error": "company not found"})
			return
		}
		if err == apperrors.ErrNotCompanyOwner {
			c.JSON(http.StatusForbidden, gin.H{"error": "only company owner can create invites"})
			return
		}
		h.logger.Error("failed to create invite", zap.Error(err))
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to create invite"})
		return
	}

	c.JSON(http.StatusCreated, invite)
}

func (h *InviteHandler) ListInvites(c *gin.Context) {
	idParam := c.Param("id")
	companyID, err := uuid.Parse(idParam)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid company ID"})
		return
	}

	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	limit, _ := strconv.Atoi(c.DefaultQuery("limit", "10"))
	status := c.Query("status")

	if page < 1 {
		page = 1
	}
	if limit < 1 || limit > 100 {
		limit = 10
	}

	invites, total, err := h.inviteService.GetInvites(c.Request.Context(), companyID, page, limit, status)
	if err != nil {
		h.logger.Error("failed to list invites", zap.Error(err))
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to list invites"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"data": invites,
		"pagination": gin.H{
			"page":  page,
			"limit": limit,
			"total": total,
		},
	})
}

func (h *InviteHandler) AcceptInvite(c *gin.Context) {
	token := c.Param("token")
	if token == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invite token is required"})
		return
	}

	userID := c.GetString("userID")
	if userID == "" {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "user not authenticated"})
		return
	}

	if err := h.inviteService.AcceptInvite(c.Request.Context(), token, userID); err != nil {
		if err == apperrors.ErrInviteNotFound {
			c.JSON(http.StatusNotFound, gin.H{"error": "invite not found"})
			return
		}
		if err == apperrors.ErrInvalidToken {
			c.JSON(http.StatusBadRequest, gin.H{"error": "invalid or already used invite"})
			return
		}
		if err == apperrors.ErrInviteExpired {
			c.JSON(http.StatusBadRequest, gin.H{"error": "invite has expired"})
			return
		}
		if err == apperrors.ErrMemberExists {
			c.JSON(http.StatusConflict, gin.H{"error": "already a member of this company"})
			return
		}
		h.logger.Error("failed to accept invite", zap.Error(err))
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to accept invite"})
		return
	}

	c.JSON(http.StatusNoContent, nil)
}

func (h *InviteHandler) RevokeInvite(c *gin.Context) {
	inviteIDParam := c.Param("invite_id")
	inviteID, err := uuid.Parse(inviteIDParam)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid invite ID"})
		return
	}

	userID := c.GetString("userID")
	if userID == "" {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "user not authenticated"})
		return
	}

	if err := h.inviteService.RevokeInvite(c.Request.Context(), inviteID, userID); err != nil {
		if err == apperrors.ErrInviteNotFound {
			c.JSON(http.StatusNotFound, gin.H{"error": "invite not found"})
			return
		}
		if err == apperrors.ErrNotCompanyOwner {
			c.JSON(http.StatusForbidden, gin.H{"error": "only company owner can revoke invites"})
			return
		}
		h.logger.Error("failed to revoke invite", zap.Error(err))
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to revoke invite"})
		return
	}

	c.JSON(http.StatusNoContent, nil)
}

func (h *InviteHandler) ListMyInvites(c *gin.Context) {
	email := c.GetString("email")
	if email == "" {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "user not authenticated"})
		return
	}

	status := c.Query("status")
	invites, err := h.inviteService.GetUserInvites(c.Request.Context(), email, status)
	if err != nil {
		h.logger.Error("failed to list user invites", zap.Error(err))
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to list invites"})
		return
	}
	type UserInviteResponse struct {
		ID             uuid.UUID  `json:"id"`
		CompanyID      uuid.UUID  `json:"company_id"`
		CompanyName    string     `json:"company_name"`
		Email          string     `json:"email"`
		InvitedBy      string     `json:"invited_by"`
		InvitedByEmail string     `json:"invited_by_email,omitempty"`
		Status         string     `json:"status"`
		ExpiresAt      time.Time  `json:"expires_at"`
		CreatedAt      time.Time  `json:"created_at"`
	}

	companyIDSet := make(map[uuid.UUID]struct{})
	type companyUserPair struct {
		CompanyID uuid.UUID
		UserID    string
	}
	memberPairSet := make(map[companyUserPair]struct{})
	for _, inv := range invites {
		companyIDSet[inv.CompanyID] = struct{}{}
		memberPairSet[companyUserPair{CompanyID: inv.CompanyID, UserID: inv.InvitedBy}] = struct{}{}
	}

	companyIDs := make([]uuid.UUID, 0, len(companyIDSet))
	for id := range companyIDSet {
		companyIDs = append(companyIDs, id)
	}

	companyNameMap := make(map[uuid.UUID]string)
	for _, cid := range companyIDs {
		company, cerr := h.companyRepo.GetByID(c.Request.Context(), cid)
		if cerr != nil {
			h.logger.Error("failed to fetch company", zap.Error(cerr))
			c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to fetch companies"})
			return
		}
		if company != nil {
			companyNameMap[cid] = company.Name
		}
	}

	memberEmailMap := make(map[companyUserPair]string)
	for pair := range memberPairSet {
		m, merr := h.memberRepo.GetByCompanyAndUser(c.Request.Context(), pair.CompanyID, pair.UserID)
		if merr != nil {
			h.logger.Error("failed to fetch member", zap.Error(merr))
			c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to fetch members"})
			return
		}
		if m != nil {
			memberEmailMap[pair] = m.Email
		}
	}

	enriched := make([]UserInviteResponse, 0, len(invites))
	for _, inv := range invites {
		companyName := ""
		if name, ok := companyNameMap[inv.CompanyID]; ok {
			companyName = name
		}
		invitedByEmail := ""
		key := companyUserPair{CompanyID: inv.CompanyID, UserID: inv.InvitedBy}
		if emailStr, ok := memberEmailMap[key]; ok && emailStr != "" {
			invitedByEmail = emailStr
		} else {
			if m, merr := h.memberRepo.GetByCompanyAndUser(c.Request.Context(), inv.CompanyID, inv.InvitedBy); merr == nil && m != nil {
				invitedByEmail = m.Email
			}
		}
		enriched = append(enriched, UserInviteResponse{
			ID:             inv.ID,
			CompanyID:      inv.CompanyID,
			CompanyName:    companyName,
			Email:          inv.Email,
			InvitedBy:      inv.InvitedBy,
			InvitedByEmail: invitedByEmail,
			Status:         inv.Status,
			ExpiresAt:      inv.ExpiresAt,
			CreatedAt:      inv.CreatedAt,
		})
	}
	c.JSON(http.StatusOK, gin.H{"data": enriched})
}

func (h *InviteHandler) AcceptInviteByID(c *gin.Context) {
	inviteIDParam := c.Param("invite_id")
	inviteID, err := uuid.Parse(inviteIDParam)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid invite ID"})
		return
	}

	userID := c.GetString("userID")
	email := c.GetString("email")
	if userID == "" || email == "" {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "user not authenticated"})
		return
	}

	if err := h.inviteService.AcceptInviteByID(c.Request.Context(), inviteID, userID, email); err != nil {
		if err == apperrors.ErrInviteNotFound {
			c.JSON(http.StatusNotFound, gin.H{"error": "invite not found"})
			return
		}
		if err == apperrors.ErrUnauthorized {
			c.JSON(http.StatusForbidden, gin.H{"error": "not allowed to accept this invite"})
			return
		}
		if err == apperrors.ErrInvalidToken {
			c.JSON(http.StatusBadRequest, gin.H{"error": "invite not pending"})
			return
		}
		if err == apperrors.ErrInviteExpired {
			c.JSON(http.StatusBadRequest, gin.H{"error": "invite has expired"})
			return
		}
		if err == apperrors.ErrMemberExists {
			c.JSON(http.StatusConflict, gin.H{"error": "already a member of this company"})
			return
		}
		h.logger.Error("failed to accept invite by id", zap.Error(err))
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to accept invite"})
		return
	}

	c.JSON(http.StatusNoContent, nil)
}

func (h *InviteHandler) DeclineInvite(c *gin.Context) {
	inviteIDParam := c.Param("invite_id")
	inviteID, err := uuid.Parse(inviteIDParam)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid invite ID"})
		return
	}

	email := c.GetString("email")
	if email == "" {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "user not authenticated"})
		return
	}

	if err := h.inviteService.DeclineInvite(c.Request.Context(), inviteID, email); err != nil {
		if err == apperrors.ErrInviteNotFound {
			c.JSON(http.StatusNotFound, gin.H{"error": "invite not found"})
			return
		}
		if err == apperrors.ErrUnauthorized {
			c.JSON(http.StatusForbidden, gin.H{"error": "not allowed to decline this invite"})
			return
		}
		if err == apperrors.ErrInvalidToken {
			c.JSON(http.StatusBadRequest, gin.H{"error": "invite not pending"})
			return
		}
		h.logger.Error("failed to decline invite", zap.Error(err))
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to decline invite"})
		return
	}

	c.JSON(http.StatusNoContent, nil)
}
