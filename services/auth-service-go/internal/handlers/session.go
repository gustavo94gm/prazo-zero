package handlers

import (
	"net/http"
	"time"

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
}

func NewSessionHandler(userRepo ports.UserRepository, jwtService ports.JWTService, logger *zap.Logger) *SessionHandler {
	return &SessionHandler{
		userRepo:     userRepo,
		jwtService:   jwtService,
		errorHandler: NewErrorHandler(logger),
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
		c.JSON(http.StatusUnauthorized, gin.H{"error": "authentication required"})
		return
	}

	user, ok := userInterface.(*domain.User)
	if !ok {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "internal server error"})
		return
	}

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
	// Por enquanto, só retorna sucesso
	// Atualizaria o timestamp no banco
	c.JSON(http.StatusOK, gin.H{
		"message":      "Activity updated",
		"lastActivity": time.Now(),
	})
}

func (h *SessionHandler) Logout(c *gin.Context) {
	// Invalidar o token/refresh token
	// Por enquanto, só retorna sucesso
	middleware.RecordAuthEvent("logout", true)
	c.JSON(http.StatusOK, gin.H{
		"message": "Logout successful",
	})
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

	// Salvaria no banco de dados
	// Por enquanto, só retorna as preferências atualizadas
	c.JSON(http.StatusOK, req)
}