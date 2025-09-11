package middleware

import (
	"strings"

	"auth-service-go/internal/services"

	"github.com/gin-gonic/gin"
)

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
			cookie, err := c.Cookie("access_token")
			if err != nil {
				c.AbortWithStatusJSON(401, gin.H{"error": "Authorization header or cookie is missing"})
				return
			}
			tokenString = cookie
		}

		user, err := jwtService.ValidateToken(tokenString)
		if err != nil {
			c.AbortWithStatusJSON(401, gin.H{"error": "Invalid token"})
			return
		}

		c.Set("userID", user.ID.String())
		c.Set("user", user)
		c.Next()
	}
}