package handlers

import (
	"encoding/base64"
	"encoding/json"
	"net/http"
	"time"

	"auth-service-go/internal/config"
	"auth-service-go/internal/ports"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
)

type AuthHandler struct {
	authService ports.AuthService
	jwtService  ports.JWTService
}

func NewAuthHandler(authService ports.AuthService, jwtService ports.JWTService) *AuthHandler {
	return &AuthHandler{
		authService: authService,
		jwtService:  jwtService,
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
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	exists, err := h.authService.CheckUserByEmail(c.Request.Context(), req.Email)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to check email"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"exists": exists})
}

func (h *AuthHandler) GenerateMagicLink(c *gin.Context) {
	var req MagicLinkRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if err := h.authService.GenerateMagicLink(c.Request.Context(), req.Email, req.Name); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Magic link sent successfully"})
}

// SessionData represents the structure of session data stored in the cookie
type SessionData struct {
	UserID      string `json:"userId"`
	Email       string `json:"email"`
	Role        string `json:"role"`
	FirstName   string `json:"firstName,omitempty"`
	LastName    string `json:"lastName,omitempty"`
	AccessToken string `json:"accessToken"`
	ExpiresAt   int64  `json:"expiresAt"` // Unix timestamp
	IssuedAt    int64  `json:"issuedAt"`  // Unix timestamp
	SessionID   string `json:"sessionId"`
}

func (h *AuthHandler) VerifyMagicLink(c *gin.Context) {
	token := c.Query("token")
	if token == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "token is required"})
		return
	}

	user, err := h.authService.VerifyMagicLink(c.Request.Context(), token)
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": err.Error()})
		return
	}

	accessToken, refreshToken, err := h.jwtService.GenerateTokenPair(user)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to generate tokens"})
		return
	}

	sessionData := SessionData{
		UserID:      user.ID.String(),
		Email:       user.Email,
		Role:        "user",
		FirstName:   user.Name,
		LastName:    "",
		AccessToken: accessToken,
		ExpiresAt:   time.Now().Add(24 * time.Hour).Unix(),
		IssuedAt:    time.Now().Unix(),
		SessionID:   uuid.New().String(),
	}

	sessionJSON, err := json.Marshal(sessionData)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to serialize session data"})
		return
	}
	
	serializedSession := base64.StdEncoding.EncodeToString(sessionJSON)

	isSecure := false
	if cfg, err := config.LoadConfig("."); err == nil {
		appURL := cfg.AppURL
		if appURL != "" && len(appURL) >= 5 && appURL[:5] == "https" {
			isSecure = true
		}
	}
	
	http.SetCookie(c.Writer, &http.Cookie{
		Name:     "auth-session",
		Value:    serializedSession,
		MaxAge:   3600 * 24, // 24 hours
		Path:     "/",
		Domain:   "",
		Secure:   isSecure,
		HttpOnly: true,
		SameSite: http.SameSiteLaxMode,
	})

	c.JSON(http.StatusOK, gin.H{
		"access_token":  accessToken,
		"refresh_token": refreshToken,
		"expires_in":    3600 * 24,
		"session_data":  sessionData,
	})
}

type OTPRequest struct {
	Email string `json:"email" binding:"required,email"`
	Name  string `json:"name"`
}

func (h *AuthHandler) GenerateOTP(c *gin.Context) {
	var req OTPRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if err := h.authService.GenerateOTP(c.Request.Context(), req.Email, req.Name); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "OTP sent successfully"})
}

type VerifyOTPRequest struct {
	Email string `json:"email" binding:"required,email"`
	OTP   string `json:"otp" binding:"required"`
}

func (h *AuthHandler) VerifyOTP(c *gin.Context) {
	var req VerifyOTPRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	user, err := h.authService.VerifyOTP(c.Request.Context(), req.Email, req.OTP)
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": err.Error()})
		return
	}

	accessToken, refreshToken, err := h.jwtService.GenerateTokenPair(user)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to generate tokens"})
		return
	}

	sessionData := SessionData{
		UserID:      user.ID.String(),
		Email:       user.Email,
		Role:        "user",
		FirstName:   user.Name,
		LastName:    "",
		AccessToken: accessToken,
		ExpiresAt:   time.Now().Add(24 * time.Hour).Unix(),
		IssuedAt:    time.Now().Unix(),
		SessionID:   uuid.New().String(),
	}

	sessionJSON, err := json.Marshal(sessionData)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to serialize session data"})
		return
	}
	
	serializedSession := base64.StdEncoding.EncodeToString(sessionJSON)

	isSecure := false
	if cfg, err := config.LoadConfig("."); err == nil {
		appURL := cfg.AppURL
		if appURL != "" && len(appURL) >= 5 && appURL[:5] == "https" {
			isSecure = true
		}
	}
	
	http.SetCookie(c.Writer, &http.Cookie{
		Name:     "auth-session",
		Value:    serializedSession,
		MaxAge:   3600 * 24, // 24 hours
		Path:     "/",
		Domain:   "",
		Secure:   isSecure,
		HttpOnly: true,
		SameSite: http.SameSiteLaxMode,
	})

	c.JSON(http.StatusOK, gin.H{
		"access_token":  accessToken,
		"refresh_token": refreshToken,
		"expires_in":    3600 * 24,
		"session_data":  sessionData,
	})
}

type RefreshTokenRequest struct {
	RefreshToken string `json:"refresh_token" binding:"required"`
}

func (h *AuthHandler) RefreshToken(c *gin.Context) {
	var req RefreshTokenRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	accessToken, newRefreshToken, err := h.jwtService.RefreshToken(req.RefreshToken)
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": err.Error()})
		return
	}

	user, err := h.jwtService.ValidateToken(accessToken)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to validate access token"})
		return
	}

	sessionData := SessionData{
		UserID:      user.ID.String(),
		Email:       user.Email,
		Role:        "user",
		FirstName:   user.Name,
		LastName:    "",
		AccessToken: accessToken,
		ExpiresAt:   time.Now().Add(24 * time.Hour).Unix(),
		IssuedAt:    time.Now().Unix(),
		SessionID:   uuid.New().String(),
	}

	sessionJSON, err := json.Marshal(sessionData)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to serialize session data"})
		return
	}
	
	serializedSession := base64.StdEncoding.EncodeToString(sessionJSON)

	isSecure := false
	if cfg, err := config.LoadConfig("."); err == nil {
		appURL := cfg.AppURL
		if appURL != "" && len(appURL) >= 5 && appURL[:5] == "https" {
			isSecure = true
		}
	}
	
	http.SetCookie(c.Writer, &http.Cookie{
		Name:     "auth-session",
		Value:    serializedSession,
		MaxAge:   3600 * 24, // 24 hours
		Path:     "/",
		Domain:   "",
		Secure:   isSecure,
		HttpOnly: true,
		SameSite: http.SameSiteLaxMode,
	})

	c.JSON(http.StatusOK, gin.H{
		"access_token":  accessToken,
		"refresh_token": newRefreshToken,
		"expires_in":    3600 * 24,
		"session_data":  sessionData,
	})
}