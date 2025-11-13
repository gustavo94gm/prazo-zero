package middleware

import (
	"errors"
	"strings"

	"auth-service-go/internal/services"
	apperrors "auth-service-go/pkg/errors"

	"github.com/gin-gonic/gin"
)

func AuthMiddleware(jwtService *services.JWTService) gin.HandlerFunc {
	return func(c *gin.Context) {
		var tokenString string
		
		accessToken, err := c.Cookie("access_token")
		if err == nil && accessToken != "" {
			tokenString = accessToken
		} else {
			authHeader := c.GetHeader("Authorization")
			if authHeader != "" {
				tokenString = strings.TrimPrefix(authHeader, "Bearer ")
				if tokenString == authHeader {
					c.AbortWithStatusJSON(401, gin.H{"error": "Invalid token format"})
					return
				}
			}
		}

		if tokenString == "" {
			c.AbortWithStatusJSON(401, gin.H{"error": "Authentication required"})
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