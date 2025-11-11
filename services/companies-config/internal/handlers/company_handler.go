package handlers

import (
	"net/http"

	"companies-config/internal/domain"
	"companies-config/internal/services"
	apperrors "companies-config/pkg/errors"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	"go.uber.org/zap"
)

type CompanyHandler struct {
	companyService services.CompanyService
	logger         *zap.Logger
}

func NewCompanyHandler(companyService services.CompanyService, logger *zap.Logger) *CompanyHandler {
	return &CompanyHandler{
		companyService: companyService,
		logger:         logger,
	}
}

type CreateCompanyRequest struct {
	Name string `json:"name" binding:"required"`
}

type UpdateCompanyRequest struct {
	Name     string          `json:"name"`
	Settings domain.Settings `json:"settings"`
	AwiseAPIToken string `json:"awise_api_token"`
	AwiseBranch    string `json:"awise_branch"`
	AwiseDisconnect bool   `json:"awise_disconnect"`
}

func (h *CompanyHandler) CreateCompany(c *gin.Context) {
	var req CreateCompanyRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid request body"})
		return
	}

	userID := c.GetString("userID")
	if userID == "" {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "user not authenticated"})
		return
	}

	ownerEmail := c.GetString("email")
	company, err := h.companyService.CreateCompany(c.Request.Context(), req.Name, userID, ownerEmail)
	if err != nil {
		h.logger.Error("failed to create company", zap.Error(err))
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to create company"})
		return
	}

	c.JSON(http.StatusCreated, company)
}

func (h *CompanyHandler) GetCompany(c *gin.Context) {
	idParam := c.Param("id")
	companyID, err := uuid.Parse(idParam)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid company ID"})
		return
	}

	userID := c.GetString("userID")
	if userID == "" {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "user not authenticated"})
		return
	}

	company, err := h.companyService.GetCompany(c.Request.Context(), companyID, userID)
	if err != nil {
		if err == apperrors.ErrCompanyNotFound {
			c.JSON(http.StatusNotFound, gin.H{"error": "company not found"})
			return
		}
		if err == apperrors.ErrForbidden {
			c.JSON(http.StatusForbidden, gin.H{"error": "access denied"})
			return
		}
		h.logger.Error("failed to get company", zap.Error(err))
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to get company"})
		return
	}

	c.JSON(http.StatusOK, company)
}

func (h *CompanyHandler) UpdateCompany(c *gin.Context) {
	idParam := c.Param("id")
	companyID, err := uuid.Parse(idParam)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid company ID"})
		return
	}

	var req UpdateCompanyRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid request body"})
		return
	}

	userID := c.GetString("userID")
	if userID == "" {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "user not authenticated"})
		return
	}

	company, err := h.companyService.UpdateCompany(c.Request.Context(), companyID, req.Name, req.Settings, req.AwiseAPIToken, req.AwiseBranch, req.AwiseDisconnect, userID)
	if err != nil {
		if err == apperrors.ErrCompanyNotFound {
			c.JSON(http.StatusNotFound, gin.H{"error": "company not found"})
			return
		}
		if err == apperrors.ErrNotCompanyOwner {
			c.JSON(http.StatusForbidden, gin.H{"error": "only company owner can update"})
			return
		}
		h.logger.Error("failed to update company", zap.Error(err))
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to update company"})
		return
	}

	c.JSON(http.StatusOK, company)
}

func (h *CompanyHandler) DeleteCompany(c *gin.Context) {
	idParam := c.Param("id")
	companyID, err := uuid.Parse(idParam)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid company ID"})
		return
	}

	userID := c.GetString("userID")
	if userID == "" {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "user not authenticated"})
		return
	}

	if err := h.companyService.DeleteCompany(c.Request.Context(), companyID, userID); err != nil {
		if err == apperrors.ErrCompanyNotFound {
			c.JSON(http.StatusNotFound, gin.H{"error": "company not found"})
			return
		}
		if err == apperrors.ErrNotCompanyOwner {
			c.JSON(http.StatusForbidden, gin.H{"error": "only company owner can delete"})
			return
		}
		h.logger.Error("failed to delete company", zap.Error(err))
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to delete company"})
		return
	}

	c.JSON(http.StatusNoContent, nil)
}

func (h *CompanyHandler) GetUserCompanies(c *gin.Context) {
	userID := c.GetString("userID")
	if userID == "" {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "user not authenticated"})
		return
	}

	companies, err := h.companyService.GetUserCompanies(c.Request.Context(), userID)
	if err != nil {
		h.logger.Error("failed to get user companies", zap.Error(err))
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to get companies"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"data": companies})
}
