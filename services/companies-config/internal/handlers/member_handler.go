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

type MemberHandler struct {
	memberService services.MemberService
	logger        *zap.Logger
}

func NewMemberHandler(memberService services.MemberService, logger *zap.Logger) *MemberHandler {
	return &MemberHandler{
		memberService: memberService,
		logger:        logger,
	}
}

type AddMemberRequest struct {
	UserID      string `json:"user_id" binding:"required"`
	Email       string `json:"email" binding:"required,email"`
	DisplayName string `json:"display_name"`
}

type UpdateMemberRequest struct {
	DisplayName string `json:"display_name"`
	Status      string `json:"status"`
}

func (h *MemberHandler) ListMembers(c *gin.Context) {
	idParam := c.Param("id")
	companyID, err := uuid.Parse(idParam)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid company ID"})
		return
	}

	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	limit, _ := strconv.Atoi(c.DefaultQuery("limit", "10"))
	search := c.Query("search")

	if page < 1 {
		page = 1
	}
	if limit < 1 || limit > 100 {
		limit = 10
	}

	members, total, err := h.memberService.GetMembers(c.Request.Context(), companyID, page, limit, search)
	if err != nil {
		h.logger.Error("failed to list members", zap.Error(err))
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to list members"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"data": members,
		"pagination": gin.H{
			"page":  page,
			"limit": limit,
			"total": total,
		},
	})
}

func (h *MemberHandler) AddMember(c *gin.Context) {
	idParam := c.Param("id")
	companyID, err := uuid.Parse(idParam)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid company ID"})
		return
	}

	var req AddMemberRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid request body"})
		return
	}

	userID := c.GetString("userID")
	if userID == "" {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "user not authenticated"})
		return
	}

	member, err := h.memberService.AddMember(c.Request.Context(), companyID, req.UserID, req.Email, req.DisplayName, userID)
	if err != nil {
		if err == apperrors.ErrMemberExists {
			c.JSON(http.StatusConflict, gin.H{"error": "member already exists"})
			return
		}
		if err == apperrors.ErrCompanyNotFound {
			c.JSON(http.StatusNotFound, gin.H{"error": "company not found"})
			return
		}
		h.logger.Error("failed to add member", zap.Error(err))
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to add member"})
		return
	}

	c.JSON(http.StatusCreated, member)
}

func (h *MemberHandler) UpdateMember(c *gin.Context) {
	memberIDParam := c.Param("member_id")
	memberID, err := uuid.Parse(memberIDParam)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid member ID"})
		return
	}

	var req UpdateMemberRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid request body"})
		return
	}

	userID := c.GetString("userID")
	if userID == "" {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "user not authenticated"})
		return
	}

	member, err := h.memberService.UpdateMember(c.Request.Context(), memberID, req.DisplayName, req.Status, userID)
	if err != nil {
		if err == apperrors.ErrMemberNotFound {
			c.JSON(http.StatusNotFound, gin.H{"error": "member not found"})
			return
		}
		if err == apperrors.ErrNotCompanyOwner {
			c.JSON(http.StatusForbidden, gin.H{"error": "only company owner can update members"})
			return
		}
		h.logger.Error("failed to update member", zap.Error(err))
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to update member"})
		return
	}

	c.JSON(http.StatusOK, member)
}

func (h *MemberHandler) RemoveMember(c *gin.Context) {
	memberIDParam := c.Param("member_id")
	memberID, err := uuid.Parse(memberIDParam)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid member ID"})
		return
	}

	userID := c.GetString("userID")
	if userID == "" {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "user not authenticated"})
		return
	}

	if err := h.memberService.RemoveMember(c.Request.Context(), memberID, userID); err != nil {
		if err == apperrors.ErrMemberNotFound {
			c.JSON(http.StatusNotFound, gin.H{"error": "member not found"})
			return
		}
		if err == apperrors.ErrNotCompanyOwner {
			c.JSON(http.StatusForbidden, gin.H{"error": "only company owner can remove members"})
			return
		}
		h.logger.Error("failed to remove member", zap.Error(err))
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to remove member"})
		return
	}

	c.JSON(http.StatusNoContent, nil)
}
