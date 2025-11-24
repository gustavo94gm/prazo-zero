package handlers

import (
	"net/http"
	"time"

	"auth-service-go/internal/config"
	"auth-service-go/internal/domain"
	"auth-service-go/internal/middleware"
	"auth-service-go/internal/ports"

	"github.com/gin-gonic/gin"
	"go.uber.org/zap"
)

type SessionHandler struct {
	userRepo     ports.UserRepository
	jwtService   ports.JWTService
	errorHandler *ErrorHandler
	logger       *zap.Logger
	cfg          *config.Config
}

func NewSessionHandler(userRepo ports.UserRepository, jwtService ports.JWTService, cfg *config.Config, logger *zap.Logger) *SessionHandler {
	return &SessionHandler{
		userRepo:     userRepo,
		jwtService:   jwtService,
		errorHandler: NewErrorHandler(logger),
		logger:       logger.With(zap.String("handler", "session")),
		cfg:          cfg,
	}
}

type UserSessionResponse struct {
	User        UserResponse    `json:"user"`
	Session     SessionInfo     `json:"session"`
	Company     CompanyInfo     `json:"company"`
	Permissions []string        `json:"permissions"`
	Preferences UserPreferences `json:"preferences"`
}

type UserResponse struct {
	ID          string    `json:"id"`
	Name        string    `json:"name"`
	Email       string    `json:"email"`
	AvatarURL   string    `json:"avatarUrl"`
	CreatedAt   time.Time `json:"createdAt"`
	UpdatedAt   time.Time `json:"updatedAt"`
}

type SessionInfo struct {
	Token        string    `json:"token"`
	RefreshToken string    `json:"refreshToken"`
	ExpiresAt    time.Time `json:"expiresAt"`
	CreatedAt    time.Time `json:"createdAt"`
	LastActivity time.Time `json:"lastActivity"`
}

type CompanyInfo struct {
	ID   string `json:"id"`
	Name string `json:"name"`
}

type UserPreferences struct {
	Theme    string `json:"theme"`
	Language string `json:"language"`
}

func (h *SessionHandler) GetMe(c *gin.Context) {
	userInterface, exists := c.Get("user")
	if !exists {
		h.logger.Warn("session_check_failed",
			zap.String("reason", "no_user_in_context"),
		)
		c.JSON(http.StatusUnauthorized, gin.H{"error": "authentication required"})
		return
	}

	user, ok := userInterface.(*domain.User)
	if !ok {
		h.logger.Error("session_check_failed",
			zap.String("reason", "invalid_user_type"),
		)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "internal server error"})
		return
	}

	h.logger.Info("session_checked",
		zap.String("user_id", user.ID.String()),
		zap.String("email", user.Email),
	)

	authHeader := c.GetHeader("Authorization")
	token := ""
	if len(authHeader) > 7 && authHeader[:7] == "Bearer " {
		token = authHeader[7:]
	}

	response := UserSessionResponse{
		User: UserResponse{
			ID:        user.ID.String(),
			Name:      user.Name,
			Email:     user.Email,
			AvatarURL: user.AvatarURL,
			CreatedAt: user.CreatedAt,
			UpdatedAt: user.UpdatedAt,
		},
		Session: SessionInfo{
			Token:        token,
			RefreshToken: "",
			ExpiresAt:    time.Now().Add(24 * time.Hour),
			CreatedAt:    time.Now(),
			LastActivity: time.Now(),
		},
		Company: CompanyInfo{
			ID:   "default-company", // Por enquanto, uma empresa padrão
			Name: "Empresa Padrão",
		},
		Permissions: []string{
			"read:products",
			"write:products",
			"read:inventory",
			"write:inventory",
		},
		Preferences: UserPreferences{
			Theme:    "light",
			Language: "pt-BR",
		},
	}

	c.JSON(http.StatusOK, response)
}

func (h *SessionHandler) UpdateActivity(c *gin.Context) {
	userInterface, exists := c.Get("user")
	if exists {
		if user, ok := userInterface.(*domain.User); ok {
			h.logger.Debug("session_activity_updated",
				zap.String("user_id", user.ID.String()),
				zap.String("email", user.Email),
			)
		}
	}

	// Por enquanto, só retorna sucesso
	// Atualizaria o timestamp no banco
	c.JSON(http.StatusOK, gin.H{
		"message":      "Activity updated",
		"lastActivity": time.Now(),
	})
}

func (h *SessionHandler) Logout(c *gin.Context) {
	userInterface, exists := c.Get("user")
	if exists {
		if user, ok := userInterface.(*domain.User); ok {
			h.logger.Info("logout_performed",
				zap.String("user_id", user.ID.String()),
				zap.String("email", user.Email),
			)
		}
	}

	isSecure := c.Request.TLS != nil || c.GetHeader("X-Forwarded-Proto") == "https"
	expired := time.Unix(0, 0)

	sameSite := http.SameSiteLaxMode
	if isSecure {
		sameSite = http.SameSiteNoneMode
	}

	cookieDomain := ""
	if h.cfg != nil {
		cookieDomain = h.cfg.CookieDomain
	}

	clear := func(name, domain string, httpOnly bool) {
		http.SetCookie(c.Writer, &http.Cookie{
			Name:     name,
			Value:    "",
			Path:     "/",
			Domain:   domain,
			Expires:  expired,
			MaxAge:   -1,
			Secure:   isSecure,
			HttpOnly: httpOnly,
			SameSite: sameSite,
		})
	}

	clear("access_token", "", true)
	clear("session_data", "", false)

	if cookieDomain != "" {
		clear("access_token", cookieDomain, true)
		clear("session_data", cookieDomain, false)
		clear("access_token", "."+cookieDomain, true)
		clear("session_data", "."+cookieDomain, false)
	}

	middleware.RecordAuthEvent("logout", true)

	if returnTo := c.Query("return_to"); returnTo != "" {
		if h.isValidRedirectURL(returnTo) {
			c.Redirect(http.StatusTemporaryRedirect, returnTo)
			return
		}
		h.logger.Warn("invalid_redirect_url_in_logout",
			zap.String("return_to", returnTo),
		)
	}

	c.JSON(http.StatusOK, gin.H{"message": "Logout successful"})
}

func (h *SessionHandler) isValidRedirectURL(redirectURL string) bool {
	if len(redirectURL) > 0 && redirectURL[0] == '/' && (len(redirectURL) == 1 || redirectURL[1] != '/') {
		return true
	}

	trustedOrigins := []string{
		"http://localhost:4000",
		"https://app.prazozero.com.br",
	}

	for _, origin := range trustedOrigins {
		if len(redirectURL) >= len(origin) && redirectURL[:len(origin)] == origin {
			if len(redirectURL) == len(origin) || redirectURL[len(origin)] == '/' || redirectURL[len(origin)] == '?' || redirectURL[len(origin)] == '#' {
				return true
			}
		}
	}

	return false
}

func (h *SessionHandler) GetPreferences(c *gin.Context) {
	preferences := UserPreferences{
		Theme:    "light",
		Language: "pt-BR",
	}
	
	c.JSON(http.StatusOK, preferences)
}

func (h *SessionHandler) UpdatePreferences(c *gin.Context) {
	var req UserPreferences
	if err := c.ShouldBindJSON(&req); err != nil {
		h.errorHandler.HandleValidationError(c, err)
		return
	}

	userInterface, exists := c.Get("user")
	if exists {
		if user, ok := userInterface.(*domain.User); ok {
			h.logger.Info("user_preferences_updated",
				zap.String("user_id", user.ID.String()),
				zap.String("email", user.Email),
				zap.String("theme", req.Theme),
				zap.String("language", req.Language),
			)
		}
	}

	// Salvaria no banco de dados
	// Por enquanto, só retorna as preferências atualizadas
	c.JSON(http.StatusOK, req)
}