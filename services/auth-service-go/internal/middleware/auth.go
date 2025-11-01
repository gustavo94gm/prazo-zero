package middleware

import (
	"encoding/base64"
	"encoding/json"
	"errors"
	"strings"

	"auth-service-go/internal/domain"
	"auth-service-go/internal/services"
	apperrors "auth-service-go/pkg/errors"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
)

// SessionData represents the structure of session data stored in the cookie
type SessionData struct {
	UserID    string `json:"userId"`
	Email     string `json:"email"`
	Role      string `json:"role"`
	FirstName string `json:"firstName,omitempty"`
	LastName  string `json:"lastName,omitempty"`
	ExpiresAt int64  `json:"expiresAt"` // Unix timestamp
	IssuedAt  int64  `json:"issuedAt"`  // Unix timestamp
	SessionID string `json:"sessionId"`
}

func AuthMiddleware(jwtService *services.JWTService) gin.HandlerFunc {
	return func(c *gin.Context) {
		var tokenString string

		authHeader := c.GetHeader("Authorization")
		if authHeader != "" {
			tokenString = strings.TrimPrefix(authHeader, "Bearer ")
			if tokenString == authHeader {
				c.AbortWithStatusJSON(401, gin.H{"error": "Invalid token format"})
				return
			}
		} else {
			cookie, err := c.Cookie("auth-session")
			if err != nil {
				c.AbortWithStatusJSON(401, gin.H{"error": "Authorization header or cookie is missing"})
				return
			}

			sessionData, err := decodeSessionData(cookie)
			if err != nil {
				c.AbortWithStatusJSON(401, gin.H{"error": "Invalid session data"})
				return
			}

			now := int64(int64(c.GetTime("request_time").Unix()))
			if sessionData.ExpiresAt <= now {
				c.AbortWithStatusJSON(401, gin.H{"error": "Session expired"})
				return
			}

			userID, err := uuid.Parse(sessionData.UserID)
			if err != nil {
				c.AbortWithStatusJSON(401, gin.H{"error": "Invalid user ID in session"})
				return
			}

			user := &domain.User{
				ID:    userID,
				Name:  sessionData.FirstName,
				Email: sessionData.Email,
			}

			c.Set("userID", user.ID.String())
			c.Set("user", user)
			c.Next()
			return
		}

		user, err := jwtService.ValidateToken(c.Request.Context(), tokenString)
		if err != nil {
			if errors.Is(err, apperrors.ErrInvalidToken) {
				c.AbortWithStatusJSON(401, gin.H{"error": "invalid authentication token"})
			} else if errors.Is(err, apperrors.ErrTokenExpired) {
				c.AbortWithStatusJSON(401, gin.H{"error": "token has expired"})
			} else {
				c.AbortWithStatusJSON(401, gin.H{"error": "authentication failed"})
			}
			return
		}

		c.Set("userID", user.ID.String())
		c.Set("user", user)
		c.Next()
	}
}

func decodeSessionData(encodedData string) (*SessionData, error) {
	jsonData, err := base64.StdEncoding.DecodeString(encodedData)
	if err != nil {
		return nil, err
	}

	var sessionData SessionData
	if err := json.Unmarshal(jsonData, &sessionData); err != nil {
		return nil, err
	}

	if sessionData.UserID == "" || sessionData.Email == "" || sessionData.Role == "" ||
		sessionData.ExpiresAt == 0 || sessionData.IssuedAt == 0 || sessionData.SessionID == "" {
		return nil, errors.New("invalid session data structure")
	}

	return &sessionData, nil
}