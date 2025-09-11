package middleware

import (
	"context"
	"fmt"
	"net/http"

	"github.com/golang-jwt/jwt/v5"
	"go.uber.org/zap"

	"persons-config/internal/config"
	"persons-config/internal/logger"
)

type ContextKey string

const UserContextKey ContextKey = "user"

const AuthContextKey ContextKey = "auth_token"

type User struct {
	ID    string
	Email string
}

func AuthMiddleware(cfg *config.Config) func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			logger.Debug("Processing auth middleware")

			cookie, err := r.Cookie("access_token")
			if err != nil {
				logger.Error("Unauthorized: missing token", zap.Error(err))
				http.Error(w, "Unauthorized", http.StatusUnauthorized)
				return
			}
			tokenString := cookie.Value

			token, err := jwt.Parse(tokenString, func(token *jwt.Token) (interface{}, error) {
				if _, ok := token.Method.(*jwt.SigningMethodHMAC); !ok {
					return nil, fmt.Errorf("unexpected signing method: %v", token.Header["alg"])
				}
				return []byte(cfg.JWTSecret), nil
			})

			if err != nil {
				logger.Error("Unauthorized: invalid token", zap.Error(err))
				http.Error(w, "Unauthorized", http.StatusUnauthorized)
				return
			}

			if claims, ok := token.Claims.(jwt.MapClaims); ok && token.Valid {
				user := &User{
					ID:    claims["sub"].(string),
					Email: claims["email"].(string),
				}

				ctx := context.WithValue(r.Context(), UserContextKey, user)
				next.ServeHTTP(w, r.WithContext(ctx))
			} else {
				logger.Error("Unauthorized: invalid token claims")
				http.Error(w, "Unauthorized", http.StatusUnauthorized)
			}
		})
	}
}

func GetUserFromContext(ctx context.Context) (*User, error) {
	user, ok := ctx.Value(UserContextKey).(*User)
	if !ok {
		return nil, fmt.Errorf("user not found in context")
	}
	return user, nil
}

func GetAuthTokenFromContext(ctx context.Context) (string, error) {
	token, ok := ctx.Value(AuthContextKey).(string)
	if !ok {
		return "", fmt.Errorf("authorization token not found in context")
	}
	return token, nil
}