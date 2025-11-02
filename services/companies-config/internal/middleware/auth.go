package middleware

import (
	"strings"

	"companies-config/internal/ports"

	"github.com/gin-gonic/gin"
)

func AuthMiddleware(jwtService ports.JWTService) gin.HandlerFunc {
	return func(c *gin.Context) {
		var userID string
		var email string

		authHeader := c.GetHeader("Authorization")
		if authHeader != "" {
			tokenString := strings.TrimPrefix(authHeader, "Bearer ")
			if tokenString == authHeader {
				c.AbortWithStatusJSON(401, gin.H{"error": "Invalid token format"})
				return
			}

			claims, err := jwtService.ValidateToken(c.Request.Context(), tokenString)
			if err != nil {
				c.AbortWithStatusJSON(401, gin.H{"error": "Invalid or expired token"})
				return
			}

			userID = claims.Sub
			email = claims.Email
			c.Set("userID", userID)
			c.Set("email", email)
			c.Next()
			return
		}

		c.Set("userID", userID)
		c.Set("email", email)
		c.Next()
	}
}
