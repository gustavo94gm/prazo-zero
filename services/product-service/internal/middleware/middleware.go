package middleware

import (
	"encoding/base64"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"strings"

	"product-service/internal/config"

	"github.com/gin-gonic/gin"
)

func AuthMiddleware(cfg *config.Config) gin.HandlerFunc {
	return func(c *gin.Context) {
		if c.Request.URL.Path == "/health" {
			c.Next()
			return
		}

		cookies := c.Request.Cookies()
		sessionFound := false
		
		for _, cookie := range cookies {
			if strings.Contains(cookie.Name, "better-auth.session_token") {
				sessionFound = true
				break
			}
		}

		if !sessionFound {
			authHeader := c.GetHeader("Authorization")
			if authHeader == "" {
				c.JSON(http.StatusUnauthorized, gin.H{
					"error": "No authentication found - missing session cookie or Authorization header",
					"code":  "NO_AUTH",
				})
				c.Abort()
				return
			}

			const bearerPrefix = "Bearer "
			if strings.HasPrefix(authHeader, bearerPrefix) {
				jwtToken := strings.TrimPrefix(authHeader, bearerPrefix)
				userID, err := extractUserIDFromJWT(jwtToken)
				if err != nil {
					c.JSON(http.StatusUnauthorized, gin.H{
						"error": fmt.Sprintf("Invalid JWT token: %v", err),
						"code":  "INVALID_JWT",
					})
					c.Abort()
					return
				}

				c.Set("user_id", userID)
				c.Next()
				return
			}
		}

		userID, err := validateSessionWithAuthService(c.Request)
		if err != nil {
			c.JSON(http.StatusUnauthorized, gin.H{
				"error": fmt.Sprintf("Session validation failed: %v", err),
				"code":  "INVALID_SESSION",
			})
			c.Abort()
			return
		}

		c.Set("user_id", userID)
		c.Next()
	}
}

// TODO: Implement proper JWT validation with JWKS
func extractUserIDFromJWT(token string) (string, error) {
	parts := strings.Split(token, ".")
	if len(parts) != 3 {
		return "", fmt.Errorf("invalid JWT format")
	}

	payload, err := base64.RawURLEncoding.DecodeString(parts[1])
	if err != nil {
		return "", fmt.Errorf("failed to decode JWT payload: %v", err)
	}

	var claims map[string]interface{}
	if err := json.Unmarshal(payload, &claims); err != nil {
		return "", fmt.Errorf("failed to parse JWT payload: %v", err)
	}

	sub, ok := claims["sub"].(string)
	if !ok {
		return "", fmt.Errorf("missing or invalid 'sub' claim")
	}

	return sub, nil
}

func validateSessionWithAuthService(req *http.Request) (string, error) {
	authURL := "http://auth-service:3001/api/v1/auth/get-session"
	authReq, err := http.NewRequest("GET", authURL, nil)
	if err != nil {
		return "", fmt.Errorf("failed to create auth request: %v", err)
	}

	for _, cookie := range req.Cookies() {
		authReq.AddCookie(cookie)
	}

	if userAgent := req.Header.Get("User-Agent"); userAgent != "" {
		authReq.Header.Set("User-Agent", userAgent)
	}

	client := &http.Client{}
	resp, err := client.Do(authReq)
	if err != nil {
		return "", fmt.Errorf("auth service request failed: %v", err)
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		return "", fmt.Errorf("auth service returned status %d", resp.StatusCode)
	}

	var sessionResp struct {
		Session struct {
			User struct {
				ID string `json:"id"`
			} `json:"user"`
		} `json:"session"`
		User struct {
			ID string `json:"id"`
		} `json:"user"`
	}

	body, err := io.ReadAll(resp.Body)
	if err != nil {
		return "", fmt.Errorf("failed to read auth response: %v", err)
	}

	if err := json.Unmarshal(body, &sessionResp); err != nil {
		return "", fmt.Errorf("failed to parse auth response: %v", err)
	}

	userID := sessionResp.User.ID
	if userID == "" {
		userID = sessionResp.Session.User.ID
	}

	if userID == "" {
		return "", fmt.Errorf("no user ID found in session")
	}

	return userID, nil
}

func CORSMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		c.Header("Access-Control-Allow-Origin", "*")
		c.Header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
		c.Header("Access-Control-Allow-Headers", "Content-Type, Authorization")
		c.Header("Access-Control-Max-Age", "86400")

		if c.Request.Method == "OPTIONS" {
			c.AbortWithStatus(http.StatusNoContent)
			return
		}

		c.Next()
	}
}

func JSONMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		c.Header("Content-Type", "application/json")
		c.Next()
	}
}
