package handlers

import (
	"crypto/rand"
	"encoding/base64"
	"net/http"

	"auth-service-go/internal/ports"

	"github.com/gin-gonic/gin"
)

type OAuthHandler struct {
	oauthService ports.OAuthService
	jwtService   ports.JWTService
}

func NewOAuthHandler(oauthService ports.OAuthService, jwtService ports.JWTService) *OAuthHandler {
	return &OAuthHandler{
		oauthService: oauthService,
		jwtService:   jwtService,
	}
}

func (h *OAuthHandler) GoogleLogin(c *gin.Context) {
	state, err := generateRandomState()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to generate state"})
		return
	}
	c.SetCookie("oauth_state", state, 3600, "/", "", false, true)
	redirectURL := h.oauthService.GetGoogleLoginURL(state)
	c.Redirect(http.StatusTemporaryRedirect, redirectURL)
}

func (h *OAuthHandler) GoogleCallback(c *gin.Context) {
	state, err := c.Cookie("oauth_state")
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "State cookie not found"})
		return
	}

	if c.Query("state") != state {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid state"})
		return
	}

	code := c.Query("code")
	user, err := h.oauthService.HandleGoogleCallback(c.Request.Context(), code)
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": err.Error()})
		return
	}

	accessToken, refreshToken, err := h.jwtService.GenerateTokenPair(c.Request.Context(), user)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to generate tokens"})
		return
	}

	c.SetCookie(
		"access_token",
		accessToken,
		3600*24,
		"/",
		"",
		false,
		true,
	)

	c.SetCookie("oauth_state", "", -1, "/", "", false, true)

	frontendURL := "https://api.prazozero.com.br/auth/callback?access_token=" + accessToken + "&refresh_token=" + refreshToken
	c.Redirect(http.StatusTemporaryRedirect, frontendURL)
}

func generateRandomState() (string, error) {
	b := make([]byte, 32)
	_, err := rand.Read(b)
	if err != nil {
		return "", err
	}
	return base64.URLEncoding.EncodeToString(b), nil
}