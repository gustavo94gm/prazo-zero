package middleware

import (
	"companies-config/internal/ports"

	"github.com/gin-gonic/gin"
)

func AuthMiddleware(jwtService ports.JWTService) gin.HandlerFunc {
	return func(c *gin.Context) {
		accessToken, err := c.Cookie("access_token")
		if err != nil || accessToken == "" {
			c.AbortWithStatusJSON(401, gin.H{"error": "authentication required"})
			return
		}

		claims, err := jwtService.ValidateToken(c.Request.Context(), accessToken)
		if err != nil {
			c.AbortWithStatusJSON(401, gin.H{"error": "invalid or expired token"})
			return
		}

		c.Set("userID", claims.Sub)
		c.Set("email", claims.Email)
		c.Next()
	}
}
