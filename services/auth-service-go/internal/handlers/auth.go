package handlers

import (
	"context"
	"encoding/base64"
	"encoding/json"
	"net/http"
	"strconv"
	"strings"
	"time"

	"auth-service-go/internal/config"
	"auth-service-go/internal/domain"
	"auth-service-go/internal/middleware"
	"auth-service-go/internal/ports"
	apperrors "auth-service-go/pkg/errors"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	"go.uber.org/zap"
	"gorm.io/gorm"
)

type AuthHandler struct {
	authService  ports.AuthService
	jwtService   ports.JWTService
	cfg          *config.Config
	errorHandler *ErrorHandler
	db           *gorm.DB
	logger       *zap.Logger
}

func NewAuthHandler(authService ports.AuthService, jwtService ports.JWTService, cfg *config.Config, db *gorm.DB, logger *zap.Logger) *AuthHandler {
	return &AuthHandler{
		authService:  authService,
		jwtService:   jwtService,
		cfg:          cfg,
		errorHandler: NewErrorHandler(logger),
		db:           db,
		logger:      logger,
	}
}

type MagicLinkRequest struct {
	Email string `json:"email" binding:"required,email"`
	Name  string `json:"name"`
}

type CheckEmailRequest struct {
	Email string `json:"email" binding:"required,email"`
}

func (h *AuthHandler) CheckEmail(c *gin.Context) {
	var req CheckEmailRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		h.errorHandler.HandleValidationError(c, err)
		return
	}

	exists, err := h.authService.CheckUserByEmail(c.Request.Context(), req.Email)
	if err != nil {
		h.errorHandler.HandleError(c, err, "check_email")
		return
	}

	c.JSON(http.StatusOK, gin.H{"exists": exists})
}

func (h *AuthHandler) GenerateMagicLink(c *gin.Context) {
	var req MagicLinkRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		h.errorHandler.HandleValidationError(c, err)
		return
	}

	if err := h.authService.GenerateMagicLink(c.Request.Context(), req.Email, req.Name); err != nil {
		middleware.RecordAuthEvent("magic_link_request", false)
		h.errorHandler.HandleError(c, err, "generate_magic_link")
		return
	}

	middleware.RecordAuthEvent("magic_link_request", true)
	c.JSON(http.StatusOK, gin.H{"message": "Magic link sent successfully"})
}

// SessionData represents the structure of session data stored in the cookie
type SessionData struct {
	UserID                       string `json:"userId"`
	Email                        string `json:"email"`
	Role                         string `json:"role"`
	FirstName                    string `json:"firstName,omitempty"`
	LastName                     string `json:"lastName,omitempty"`
	ExpiresAt                    int64  `json:"expiresAt"` // Unix timestamp
	IssuedAt                     int64  `json:"issuedAt"`  // Unix timestamp
	SessionID                    string `json:"sessionId"`
	CompanyID                    string `json:"companyId,omitempty"`
	NotificationDaysBeforeExpiry int    `json:"notificationDaysBeforeExpiry,omitempty"`
}

func (h *AuthHandler) setAuthCookieAndResponse(c *gin.Context, user *domain.User, accessToken, refreshToken string) {
	companyID, notificationDays := h.fetchUserCompanySettings(c.Request.Context(), user.ID.String())
	h.logger.Info("auth cookie data resolved",
		zap.String("user_id", user.ID.String()),
		zap.String("company_id", companyID),
		zap.Int("notification_days_before_expiry", notificationDays),
	)
	setAuthSessionCookie(c, user, accessToken, h.cfg.AppURL, companyID, notificationDays)

	c.JSON(http.StatusOK, gin.H{
		"refresh_token": refreshToken,
		"expires_in":    3600 * 24,
		"message":       "Authentication successful",
	})
}

func (h *AuthHandler) fetchUserCompanySettings(ctx context.Context, userID string) (string, int) {
	var memberRow struct {
		ID       string
		Settings []byte
	}
	memberErr := h.db.WithContext(ctx).Raw(`
		SELECT c.id::text AS id, c.settings
		FROM tenants.companies c
		INNER JOIN tenants.company_members m ON m.company_id = c.id
		WHERE m.user_id = ?
		LIMIT 1
	`, userID).Scan(&memberRow).Error

	var ownerRow struct {
		ID       string
		Settings []byte
	}
	ownerErr := h.db.WithContext(ctx).Raw(`
		SELECT c.id::text AS id, c.settings
		FROM tenants.companies c
		WHERE c.owner_id = ?
		LIMIT 1
	`, userID).Scan(&ownerRow).Error

	extractDays := func(raw []byte) (int, bool) {
		if len(raw) == 0 {
			return 0, false
		}
		var settings map[string]interface{}
		if err := json.Unmarshal(raw, &settings); err != nil {
			return 0, false
		}
		v, ok := settings["notification_days_before_expiry"]
		if !ok {
			return 0, false
		}
		switch t := v.(type) {
		case float64:
			return int(t), true
		case int:
			return t, true
		case string:
			if parsed, err := strconv.Atoi(t); err == nil {
				return parsed, true
			}
		}
		return 0, false
	}

	memberDays, memberHas := extractDays(memberRow.Settings)
	ownerDays, ownerHas := extractDays(ownerRow.Settings)

	// Seleção de prioridade: membro com valor -> owner com valor -> membro sem valor -> owner sem valor -> nenhum
	var companyID string
	var notificationDays int
	var source string
	if memberRow.ID != "" && memberHas {
		companyID = memberRow.ID
		notificationDays = memberDays
		source = "member_with_value"
	} else if ownerRow.ID != "" && ownerHas {
		companyID = ownerRow.ID
		notificationDays = ownerDays
		source = "owner_with_value"
	} else if memberRow.ID != "" {
		companyID = memberRow.ID
		notificationDays = 7
		source = "member_default"
	} else if ownerRow.ID != "" {
		companyID = ownerRow.ID
		notificationDays = 7
		source = "owner_default"
	} else {
		companyID = ""
		notificationDays = 7
		source = "none"
	}

	h.logger.Info("resolved company settings",
		zap.String("user_id", userID),
		zap.String("member_company_id", memberRow.ID),
		zap.String("owner_company_id", ownerRow.ID),
		zap.Bool("member_has_value", memberHas),
		zap.Bool("owner_has_value", ownerHas),
		zap.String("selected_source", source),
		zap.String("selected_company_id", companyID),
		zap.Int("notification_days_before_expiry", notificationDays),
		zap.Error(memberErr),
		zap.Error(ownerErr),
	)

	return companyID, notificationDays
}

func setAuthSessionCookie(c *gin.Context, user *domain.User, accessToken, appURL, companyID string, notificationDays int) {
	isSecure := strings.HasPrefix(appURL, "https") || c.Request.TLS != nil || c.GetHeader("X-Forwarded-Proto") == "https"

	sameSite := http.SameSiteLaxMode
	if isSecure {
		sameSite = http.SameSiteNoneMode
	}

	cookieDomain := ""
	if strings.Contains(appURL, "app.prazozero.com.br") {
		cookieDomain = ".prazozero.com.br"
	}

	http.SetCookie(c.Writer, &http.Cookie{
		Name:     "access_token",
		Value:    accessToken,
		MaxAge:   3600 * 24,
		Path:     "/",
		Domain:   cookieDomain,
		Secure:   isSecure,
		HttpOnly: true,
		SameSite: sameSite,
	})

	sessionData := SessionData{
		UserID:                       user.ID.String(),
		Email:                        user.Email,
		Role:                         "user",
		FirstName:                    user.Name,
		LastName:                     "",
		ExpiresAt:                    time.Now().Add(24 * time.Hour).Unix(),
		IssuedAt:                     time.Now().Unix(),
		SessionID:                    uuid.New().String(),
		CompanyID:                    companyID,
		NotificationDaysBeforeExpiry: notificationDays,
	}

	sessionJSON, err := json.Marshal(sessionData)
	if err != nil {
		logger, exists := c.Get("logger")
		if exists {
			if zapLogger, ok := logger.(*zap.Logger); ok {
				zapLogger.Error("failed to marshal session data", zap.Error(err))
			}
		}
		c.AbortWithStatusJSON(http.StatusInternalServerError, gin.H{
			"error": "failed to set session cookie",
		})
		return
	}

	serializedSession := base64.StdEncoding.EncodeToString(sessionJSON)

	http.SetCookie(c.Writer, &http.Cookie{
		Name:     "session_data",
		Value:    serializedSession,
		MaxAge:   3600 * 24,
		Path:     "/",
		Domain:   cookieDomain,
		Secure:   isSecure,
		HttpOnly: false,
		SameSite: sameSite,
	})
}

func (h *AuthHandler) VerifyMagicLink(c *gin.Context) {
	token := c.Query("token")
	if token == "" {
		h.errorHandler.HandleValidationError(c, apperrors.ErrMissingToken)
		return
	}

	user, err := h.authService.VerifyMagicLink(c.Request.Context(), token)
	if err != nil {
		middleware.RecordAuthEvent("magic_link_login", false)
		h.errorHandler.HandleError(c, err, "verify_magic_link")
		return
	}

	accessToken, refreshToken, err := h.jwtService.GenerateTokenPair(c.Request.Context(), user)
	if err != nil {
		middleware.RecordAuthEvent("magic_link_login", false)
		h.errorHandler.HandleError(c, err, "generate_tokens_verify_magic_link")
		return
	}

	middleware.RecordAuthEvent("magic_link_login", true)
	h.setAuthCookieAndResponse(c, user, accessToken, refreshToken)
}

type OTPRequest struct {
	Email string `json:"email" binding:"required,email"`
	Name  string `json:"name"`
}

func (h *AuthHandler) GenerateOTP(c *gin.Context) {
	var req OTPRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		h.errorHandler.HandleValidationError(c, err)
		return
	}

	if err := h.authService.GenerateOTP(c.Request.Context(), req.Email, req.Name); err != nil {
		middleware.RecordAuthEvent("otp_request", false)
		h.errorHandler.HandleError(c, err, "generate_otp")
		return
	}

	middleware.RecordAuthEvent("otp_request", true)
	c.JSON(http.StatusOK, gin.H{"message": "OTP sent successfully"})
}

type VerifyOTPRequest struct {
	Email string `json:"email" binding:"required,email"`
	OTP   string `json:"otp" binding:"required"`
}

func (h *AuthHandler) VerifyOTP(c *gin.Context) {
	var req VerifyOTPRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		h.errorHandler.HandleValidationError(c, err)
		return
	}

	user, err := h.authService.VerifyOTP(c.Request.Context(), req.Email, req.OTP)
	if err != nil {
		middleware.RecordAuthEvent("otp_login", false)
		h.errorHandler.HandleError(c, err, "verify_otp")
		return
	}

	accessToken, refreshToken, err := h.jwtService.GenerateTokenPair(c.Request.Context(), user)
	if err != nil {
		middleware.RecordAuthEvent("otp_login", false)
		h.errorHandler.HandleError(c, err, "generate_tokens_verify_otp")
		return
	}

	middleware.RecordAuthEvent("otp_login", true)
	h.setAuthCookieAndResponse(c, user, accessToken, refreshToken)
}

type RefreshTokenRequest struct {
	RefreshToken string `json:"refresh_token" binding:"required"`
}

func (h *AuthHandler) RefreshToken(c *gin.Context) {
	var req RefreshTokenRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		h.errorHandler.HandleValidationError(c, err)
		return
	}

	accessToken, newRefreshToken, err := h.jwtService.RefreshToken(c.Request.Context(), req.RefreshToken)
	if err != nil {
		middleware.RecordAuthEvent("token_refresh", false)
		h.errorHandler.HandleError(c, err, "refresh_token")
		return
	}

	user, err := h.jwtService.ValidateToken(c.Request.Context(), accessToken)
	if err != nil {
		middleware.RecordAuthEvent("token_refresh", false)
		h.errorHandler.HandleError(c, err, "validate_access_token")
		return
	}

	middleware.RecordAuthEvent("token_refresh", true)
	h.setAuthCookieAndResponse(c, user, accessToken, newRefreshToken)
	}