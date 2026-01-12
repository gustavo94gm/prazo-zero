package middleware

import (
	"context"
	"net/http"

	"api-external/internal/config"

	"github.com/golang-jwt/jwt/v5"
)

func AuthMiddleware(cfg *config.Config) func(http.Handler) http.Handler {
    secret := cfg.JWTSecret
    return func(next http.Handler) http.Handler {
        return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
            cookie, err := r.Cookie("access_token")
            if err != nil || cookie.Value == "" {
                http.Error(w, "authentication required", http.StatusUnauthorized)
                return
            }

            tokenString := cookie.Value
            token, err := jwt.Parse(tokenString, func(token *jwt.Token) (interface{}, error) {
                if _, ok := token.Method.(*jwt.SigningMethodHMAC); !ok {
                    return nil, jwt.ErrTokenInvalidClaims
                }
                return []byte(secret), nil
            })

            if err != nil || !token.Valid {
                http.Error(w, "invalid or expired token", http.StatusUnauthorized)
                return
            }

            next.ServeHTTP(w, r.WithContext(context.Background()))
        })
    }
}

