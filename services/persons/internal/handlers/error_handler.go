package handlers

import (
	"errors"
	"net/http"

	apperrors "persons/pkg/errors"

	"github.com/gin-gonic/gin"
	"go.uber.org/zap"
)

type ErrorHandler struct {
	logger *zap.Logger
}

func NewErrorHandler(logger *zap.Logger) *ErrorHandler {
	return &ErrorHandler{
		logger: logger.With(zap.String("component", "error-handler")),
	}
}

func (h *ErrorHandler) HandleError(c *gin.Context, err error, operation string) {
	h.logger.Error("operation failed",
		zap.String("operation", operation),
		zap.Error(err),
	)

	switch {
	case errors.Is(err, apperrors.ErrPreferencesNotFound):
		c.JSON(http.StatusNotFound, gin.H{"error": "preferences not found"})
	case errors.Is(err, apperrors.ErrPreferencesAlreadyExist):
		c.JSON(http.StatusConflict, gin.H{"error": "preferences already exist"})
	case errors.Is(err, apperrors.ErrInvalidUserID):
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid user ID"})
	default:
		c.JSON(http.StatusInternalServerError, gin.H{"error": "internal server error"})
	}
}

func (h *ErrorHandler) HandleValidationError(c *gin.Context, err error) {
	h.logger.Warn("validation error",
		zap.Error(err),
	)
	c.JSON(http.StatusBadRequest, gin.H{
		"error":   "validation failed",
		"details": err.Error(),
	})
}
