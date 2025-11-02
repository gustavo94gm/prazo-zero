package handlers

import (
	"encoding/json"
	"net/http"

	"persons/internal/domain"
	"persons/internal/ports"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	"go.uber.org/zap"
)

type UserPreferencesHandler struct {
	service      ports.UserPreferencesService
	errorHandler *ErrorHandler
	logger       *zap.Logger
}

func NewUserPreferencesHandler(service ports.UserPreferencesService, logger *zap.Logger) *UserPreferencesHandler {
	return &UserPreferencesHandler{
		service:      service,
		errorHandler: NewErrorHandler(logger),
		logger:       logger.With(zap.String("handler", "user-preferences")),
	}
}

func (h *UserPreferencesHandler) GetUserPreferences(c *gin.Context) {
	userIDParam := c.Param("userId")
	userID, err := uuid.Parse(userIDParam)
	if err != nil {
		h.errorHandler.HandleValidationError(c, err)
		return
	}

	preferences, err := h.service.GetUserPreferences(c.Request.Context(), userID)
	if err != nil {
		h.errorHandler.HandleError(c, err, "get_user_preferences")
		return
	}

	response := h.toResponse(preferences)
	c.JSON(http.StatusOK, response)
}

func (h *UserPreferencesHandler) CreateUserPreferences(c *gin.Context) {
	userIDParam := c.Param("userId")
	userID, err := uuid.Parse(userIDParam)
	if err != nil {
		h.errorHandler.HandleValidationError(c, err)
		return
	}

	var req domain.UserPreferencesRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		h.errorHandler.HandleValidationError(c, err)
		return
	}

	preferences, err := h.service.CreateUserPreferences(c.Request.Context(), userID, &req)
	if err != nil {
		h.errorHandler.HandleError(c, err, "create_user_preferences")
		return
	}

	response := h.toResponse(preferences)
	c.JSON(http.StatusCreated, response)
}

func (h *UserPreferencesHandler) UpdateUserPreferences(c *gin.Context) {
	userIDParam := c.Param("userId")
	userID, err := uuid.Parse(userIDParam)
	if err != nil {
		h.errorHandler.HandleValidationError(c, err)
		return
	}

	var req domain.UserPreferencesRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		h.errorHandler.HandleValidationError(c, err)
		return
	}

	preferences, err := h.service.UpdateUserPreferences(c.Request.Context(), userID, &req)
	if err != nil {
		h.errorHandler.HandleError(c, err, "update_user_preferences")
		return
	}

	response := h.toResponse(preferences)
	c.JSON(http.StatusOK, response)
}

func (h *UserPreferencesHandler) toResponse(preferences *domain.UserPreferences) domain.UserPreferencesResponse {
	var additionalSettings map[string]interface{}
	if preferences.AdditionalSettings != "" {
		json.Unmarshal([]byte(preferences.AdditionalSettings), &additionalSettings)
	}

	return domain.UserPreferencesResponse{
		ID:                 preferences.ID.String(),
		UserID:             preferences.UserID.String(),
		Theme:              preferences.Theme,
		Language:           preferences.Language,
		Timezone:           preferences.Timezone,
		AdditionalSettings: additionalSettings,
		CreatedAt:          preferences.CreatedAt,
		UpdatedAt:          preferences.UpdatedAt,
	}
}
