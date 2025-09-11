package middleware

import (
	"context"
	"fmt"
	"net/http"
	"strings"
	"time"

	"product-service/internal/clients"
	"product-service/internal/config"
	"product-service/pkg/types"

	"github.com/gin-gonic/gin"
	"github.com/golang-jwt/jwt/v5"
)

type AuthMiddleware struct {
	jwtSecret      string
	dbClient       *clients.DatabaseClient
	skipAuth       []string
}

type JWTClaims struct {
	Sub   string `json:"sub"`
	Email string `json:"email"`
	Name  string `json:"name"`
	Iat   int64  `json:"iat"`
	Exp   int64  `json:"exp"`
	jwt.RegisteredClaims
}

func NewAuthMiddleware(cfg *config.Config, dbClient *clients.DatabaseClient) *AuthMiddleware {
	return &AuthMiddleware{
		jwtSecret: cfg.JWTSecret,
		dbClient:  dbClient,
		skipAuth: []string{
			"/health",
			"/",
		},
	}
}

func (a *AuthMiddleware) AuthRequired() gin.HandlerFunc {
	return func(c *gin.Context) {
		for _, path := range a.skipAuth {
			if c.Request.URL.Path == path {
				c.Next()
				return
			}
		}

		tokenString := ""
		authHeader := c.GetHeader("Authorization")
		if authHeader != "" {
			parts := strings.SplitN(authHeader, " ", 2)
			if len(parts) == 2 && strings.ToLower(parts[0]) == "bearer" {
				tokenString = parts[1]
			}
		}

		if tokenString == "" {
			cookie, err := c.Cookie("access_token")
			if err == nil && cookie != "" {
				tokenString = cookie
			}
		}

		if tokenString == "" {
			a.unauthorizedResponse(c, "Authorization token not found in header or cookie")
			return
		}

		claims, err := a.validateJWTToken(tokenString)
		if err != nil {
			a.unauthorizedResponse(c, fmt.Sprintf("Invalid JWT token: %v", err))
			return
		}

		authContext, err := a.getAuthContext(c.Request.Context(), claims.Sub, claims.Email)
		if err != nil {
			a.unauthorizedResponse(c, fmt.Sprintf("Failed to get user context: %v", err))
			return
		}

		c.Set("auth", authContext)
		c.Set("user_id", authContext.UserID)
		c.Set("company_id", authContext.CompanyID)
		c.Set("member_id", authContext.MemberID)
		c.Set("email", authContext.Email)

		c.Next()
	}
}

func (a *AuthMiddleware) OptionalAuth() gin.HandlerFunc {
	return func(c *gin.Context) {
		authHeader := c.GetHeader("Authorization")
		if authHeader == "" {
			c.Next()
			return
		}

		parts := strings.SplitN(authHeader, " ", 2)
		if len(parts) != 2 || strings.ToLower(parts[0]) != "bearer" {
			c.Next()
			return
		}

		tokenString := parts[1]
		claims, err := a.validateJWTToken(tokenString)
		if err != nil {
			c.Next()
			return
		}

		authContext, err := a.getAuthContext(c.Request.Context(), claims.Sub, claims.Email)
		if err != nil {
			c.Next()
			return
		}

		c.Set("auth", authContext)
		c.Set("user_id", authContext.UserID)
		c.Set("company_id", authContext.CompanyID)
		c.Set("member_id", authContext.MemberID)
		c.Set("email", authContext.Email)

		c.Next()
	}
}

func (a *AuthMiddleware) validateJWTToken(tokenString string) (*JWTClaims, error) {
	token, err := jwt.ParseWithClaims(tokenString, &JWTClaims{}, func(token *jwt.Token) (interface{}, error) {
		if _, ok := token.Method.(*jwt.SigningMethodHMAC); !ok {
			return nil, fmt.Errorf("unexpected signing method: %v", token.Header["alg"])
		}
		return []byte(a.jwtSecret), nil
	})

	if err != nil {
		return nil, err
	}

	claims, ok := token.Claims.(*JWTClaims)
	if !ok || !token.Valid {
		return nil, fmt.Errorf("invalid token claims")
	}

	if time.Now().Unix() > claims.Exp {
		return nil, fmt.Errorf("token has expired")
	}

	return claims, nil
}

func (a *AuthMiddleware) getAuthContext(ctx context.Context, userID, email string) (*types.AuthContext, error) {
	sql := `
		SELECT 
			cm.id as member_id,
			cm.company_id,
			cm.user_id,
			cm.email,
			c.name as company_name,
			c.status as company_status
		FROM company_members cm
		JOIN companies c ON c.id = cm.company_id
		WHERE cm.user_id = $1 
		AND cm.email = $2 
		AND cm.status = 'active'
		AND c.status = 'active'
		LIMIT 1
	`

	response, err := a.dbClient.QueryOptional(ctx, sql, userID, email)
	if err != nil {
		return nil, fmt.Errorf("database query failed: %v", err)
	}

	if response == nil {
		return nil, fmt.Errorf("user is not a member of any active company")
	}

	memberID, ok := response["member_id"].(string)
	if !ok {
		return nil, fmt.Errorf("invalid member_id in database response")
	}

	companyID, ok := response["company_id"].(string)
	if !ok {
		return nil, fmt.Errorf("invalid company_id in database response")
	}

	return &types.AuthContext{
		UserID:    userID,
		CompanyID: companyID,
		MemberID:  memberID,
		Email:     email,
	}, nil
}

func (a *AuthMiddleware) unauthorizedResponse(c *gin.Context, message string) {
	response := types.APIResponse{
		Success: false,
		Error:   message,
		Message: "Authentication required",
	}

	c.JSON(http.StatusUnauthorized, response)
	c.Abort()
}

func GetAuthContext(c *gin.Context) (*types.AuthContext, error) {
	authInterface, exists := c.Get("auth")
	if !exists {
		return nil, fmt.Errorf("auth context not found")
	}

	authContext, ok := authInterface.(*types.AuthContext)
	if !ok {
		return nil, fmt.Errorf("invalid auth context type")
	}

	return authContext, nil
}

func GetCompanyID(c *gin.Context) (string, error) {
	companyIDInterface, exists := c.Get("company_id")
	if !exists {
		return "", fmt.Errorf("company_id not found in context")
	}

	companyID, ok := companyIDInterface.(string)
	if !ok {
		return "", fmt.Errorf("invalid company_id type")
	}

	if companyID == "" {
		return "", fmt.Errorf("empty company_id")
	}

	return companyID, nil
}

func GetUserID(c *gin.Context) (string, error) {
	userIDInterface, exists := c.Get("user_id")
	if !exists {
		return "", fmt.Errorf("user_id not found in context")
	}

	userID, ok := userIDInterface.(string)
	if !ok {
		return "", fmt.Errorf("invalid user_id type")
	}

	if userID == "" {
		return "", fmt.Errorf("empty user_id")
	}

	return userID, nil
}

func CORSMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		c.Header("Access-Control-Allow-Origin", "*")
		c.Header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
		c.Header("Access-Control-Allow-Headers", "Content-Type, Authorization, X-Requested-With")
		c.Header("Access-Control-Max-Age", "86400")

		if c.Request.Method == "OPTIONS" {
			c.AbortWithStatus(http.StatusOK)
			return
		}

		c.Next()
	}
}

func RequestID() gin.HandlerFunc {
	return gin.HandlerFunc(func(c *gin.Context) {
		requestID := c.GetHeader("X-Request-ID")
		if requestID == "" {
			requestID = fmt.Sprintf("%d", time.Now().UnixNano())
		}
		
		c.Set("request_id", requestID)
		c.Header("X-Request-ID", requestID)
		c.Next()
	})
}