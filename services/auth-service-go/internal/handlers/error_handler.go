package handlers

import (
	"errors"

	apperrors "auth-service-go/pkg/errors"

	"github.com/gin-gonic/gin"
	"go.uber.org/zap"
)

type ErrorHandler struct {
	logger *zap.Logger
}

func NewErrorHandler(logger *zap.Logger) *ErrorHandler {
	return &ErrorHandler{logger: logger}
}

func (eh *ErrorHandler) HandleError(c *gin.Context, err error, context string) {
	eh.logger.Error("handler error",
		zap.Error(err),
		zap.String("context", context),
		zap.String("path", c.Request.URL.Path),
		zap.String("method", c.Request.Method),
	)

	switch {
	case errors.Is(err, apperrors.ErrUserNotFound):
		c.JSON(404, gin.H{"error": "user not found"})
	case errors.Is(err, apperrors.ErrInvalidMagicLink):
		c.JSON(401, gin.H{"error": "invalid or expired magic link"})
	case errors.Is(err, apperrors.ErrInvalidOTP):
		c.JSON(401, gin.H{"error": "invalid or expired OTP"})
	case errors.Is(err, apperrors.ErrInvalidRefreshToken):
		c.JSON(401, gin.H{"error": "invalid refresh token"})
	case errors.Is(err, apperrors.ErrInvalidToken):
		c.JSON(401, gin.H{"error": "invalid authentication token"})
	case errors.Is(err, apperrors.ErrDuplicateEmail):
		c.JSON(409, gin.H{"error": "email already registered"})
	case errors.Is(err, apperrors.ErrInvalidEmail):
		c.JSON(400, gin.H{"error": "invalid email format"})
	case errors.Is(err, apperrors.ErrTokenExpired):
		c.JSON(401, gin.H{"error": "token has expired"})
	case errors.Is(err, apperrors.ErrInvalidCredentials):
		c.JSON(401, gin.H{"error": "invalid credentials"})
	case errors.Is(err, apperrors.ErrOTPExpired):
		c.JSON(401, gin.H{"error": "OTP has expired"})
	case errors.Is(err, apperrors.ErrMagicLinkExpired):
		c.JSON(401, gin.H{"error": "magic link has expired"})
	case errors.Is(err, apperrors.ErrRefreshTokenExpired):
		c.JSON(401, gin.H{"error": "refresh token has expired"})
	case errors.Is(err, apperrors.ErrRefreshTokenUsed):
		c.JSON(401, gin.H{"error": "refresh token already used"})
	default:
		c.JSON(500, gin.H{"error": "internal server error"})
	}
}

func (eh *ErrorHandler) HandleValidationError(c *gin.Context, err error) {
	eh.logger.Warn("validation error",
		zap.Error(err),
		zap.String("path", c.Request.URL.Path),
	)
	c.JSON(400, gin.H{"error": err.Error()})
}
