package handlers

import (
	"crypto/rand"
	"encoding/base64"
	"net/http"

	"auth-service-go/internal/middleware"
	"auth-service-go/internal/ports"

	"github.com/gin-gonic/gin"
	"go.uber.org/zap"
)

type OAuthHandler struct {
	oauthService ports.OAuthService
	jwtService   ports.JWTService
	errorHandler *ErrorHandler
	frontendURL  string
}

func NewOAuthHandler(oauthService ports.OAuthService, jwtService ports.JWTService, frontendURL string, logger *zap.Logger) *OAuthHandler {
	return &OAuthHandler{
		oauthService: oauthService,
		jwtService:   jwtService,
		errorHandler: NewErrorHandler(logger),
		frontendURL:  frontendURL,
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

	setAuthSessionCookie(c, user, accessToken, h.frontendURL)

	c.SetCookie("oauth_state", "", -1, "/", "", false, true)

	redirectURL := h.frontendURL + "/auth/callback?status=success"
	c.Redirect(http.StatusTemporaryRedirect, redirectURL)
	
	_ = refreshToken
}

func generateRandomState() (string, error) {
	b := make([]byte, 32)
	_, err := rand.Read(b)
	if err != nil {
		return "", err
	}
	return base64.URLEncoding.EncodeToString(b), nil
}