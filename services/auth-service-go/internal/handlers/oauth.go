package handlers

import (
	"context"
	"crypto/rand"
	"encoding/base64"
	"encoding/json"
	"net/http"
	"strconv"

	"auth-service-go/internal/middleware"
	"auth-service-go/internal/ports"

	"github.com/gin-gonic/gin"
	"go.uber.org/zap"
	"gorm.io/gorm"
)

type OAuthHandler struct {
	oauthService        ports.OAuthService
	jwtService          ports.JWTService
	errorHandler        *ErrorHandler
	frontendURL         string
	db                  *gorm.DB
	logger              *zap.Logger
}

func NewOAuthHandler(oauthService ports.OAuthService, jwtService ports.JWTService, frontendURL string, db *gorm.DB, logger *zap.Logger) *OAuthHandler {
	return &OAuthHandler{
		oauthService:        oauthService,
		jwtService:          jwtService,
		errorHandler:        NewErrorHandler(logger),
		frontendURL:         frontendURL,
		db:                  db,
		logger:              logger,
	}
}

func (h *OAuthHandler) GoogleLogin(c *gin.Context) {
	state, err := generateRandomState()
	if err != nil {
		h.errorHandler.HandleError(c, err, "generate_oauth_state")
		return
	}
	c.SetCookie("oauth_state", state, 3600, "/", "", false, true)
	redirectURL := h.oauthService.GetGoogleLoginURL(state)
	c.Redirect(http.StatusTemporaryRedirect, redirectURL)
}

func (h *OAuthHandler) GoogleCallback(c *gin.Context) {
	state, err := c.Cookie("oauth_state")
	if err != nil {
		h.errorHandler.HandleValidationError(c, err)
		return
	}

	if c.Query("state") != state {
		h.errorHandler.HandleValidationError(c, err)
		return
	}

	code := c.Query("code")
	user, err := h.oauthService.HandleGoogleCallback(c.Request.Context(), code)
	if err != nil {
		middleware.RecordAuthEvent("google_login", false)
		h.errorHandler.HandleError(c, err, "google_callback")
		return
	}

	accessToken, refreshToken, err := h.jwtService.GenerateTokenPair(c.Request.Context(), user)
	if err != nil {
		middleware.RecordAuthEvent("google_login", false)
		h.errorHandler.HandleError(c, err, "generate_tokens_oauth")
		return
	}

	middleware.RecordAuthEvent("google_login", true)

	companyID, notificationDays := h.fetchUserCompanySettings(c.Request.Context(), user.ID.String())
	setAuthSessionCookie(c, user, accessToken, h.frontendURL, companyID, notificationDays)

	c.SetCookie("oauth_state", "", -1, "/", "", false, true)

	redirectURL := h.frontendURL + "/auth/callback?status=success"
	c.Redirect(http.StatusTemporaryRedirect, redirectURL)
	
	_ = refreshToken
}

func (h *OAuthHandler) fetchUserCompanySettings(ctx context.Context, userID string) (string, int) {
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

	h.logger.Info("resolved company settings oauth",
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

func generateRandomState() (string, error) {
	b := make([]byte, 32)
	_, err := rand.Read(b)
	if err != nil {
		return "", err
	}
	return base64.URLEncoding.EncodeToString(b), nil
}