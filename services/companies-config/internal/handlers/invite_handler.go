package handlers

import (
	"net/http"
	"strconv"

	"companies-config/internal/services"
	apperrors "companies-config/pkg/errors"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	"go.uber.org/zap"
)

type InviteHandler struct {
	inviteService services.InviteService
	logger        *zap.Logger
}

func NewInviteHandler(inviteService services.InviteService, logger *zap.Logger) *InviteHandler {
	return &InviteHandler{
		inviteService: inviteService,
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
