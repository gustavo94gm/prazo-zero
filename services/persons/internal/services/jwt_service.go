package services

import (
	"context"
	"fmt"

	"persons/internal/config"

	"github.com/golang-jwt/jwt/v5"
	"github.com/google/uuid"
	"go.uber.org/zap"
)

type JWTServiceImpl struct {
	cfg    *config.Config
	logger *zap.Logger
}

func NewJWTService(cfg *config.Config, logger *zap.Logger) *JWTServiceImpl {
	return &JWTServiceImpl{
		cfg:    cfg,
		logger: logger.With(zap.String("service", "jwt")),
	}
}

type Claims struct {
	Name       string `json:"name"`
	Email      string `json:"email"`
	AvatarURL  string `json:"avatar_url"`
	Provider   string `json:"provider"`
	ProviderID string `json:"provider_id"`
	jwt.RegisteredClaims
}

func (s *JWTServiceImpl) ValidateToken(ctx context.Context, tokenString string) (uuid.UUID, error) {
	token, err := jwt.ParseWithClaims(tokenString, &Claims{}, func(token *jwt.Token) (interface{}, error) {
		if _, ok := token.Method.(*jwt.SigningMethodHMAC); !ok {
			return nil, fmt.Errorf("unexpected signing method: %v", token.Header["alg"])
		}
		return []byte(s.cfg.JWTSecret), nil
	})

	if err != nil {
		s.logger.Warn("token validation failed", zap.Error(err))
		return uuid.Nil, fmt.Errorf("invalid token: %w", err)
	}

	claims, ok := token.Claims.(*Claims)
	if !ok || !token.Valid {
		s.logger.Warn("invalid token claims")
		return uuid.Nil, fmt.Errorf("invalid token claims")
	}

	if claims.Subject == "" {
		s.logger.Warn("missing subject in token")
		return uuid.Nil, fmt.Errorf("missing subject in token")
	}

	userID, err := uuid.Parse(claims.Subject)
	if err != nil {
		s.logger.Warn("invalid user_id in token",
			zap.String("subject", claims.Subject),
			zap.Error(err),
		)
		return uuid.Nil, fmt.Errorf("invalid user_id in token: %w", err)
	}

	return userID, nil
}
