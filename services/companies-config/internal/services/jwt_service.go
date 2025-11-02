package services

import (
	"context"
	"fmt"

	"companies-config/internal/config"
	"companies-config/internal/ports"
	apperrors "companies-config/pkg/errors"

	"github.com/golang-jwt/jwt/v5"
)

type jwtService struct {
	cfg *config.Config
}

func NewJWTService(cfg *config.Config) ports.JWTService {
	return &jwtService{
		cfg: cfg,
	}
}

func (s *jwtService) ValidateToken(ctx context.Context, tokenString string) (*ports.JWTClaims, error) {
	token, err := jwt.Parse(tokenString, func(token *jwt.Token) (interface{}, error) {
		if _, ok := token.Method.(*jwt.SigningMethodHMAC); !ok {
			return nil, fmt.Errorf("unexpected signing method: %v", token.Header["alg"])
		}
		return []byte(s.cfg.JWTSecret), nil
	})

	if err != nil {
		return nil, apperrors.ErrInvalidToken
	}

	if !token.Valid {
		return nil, apperrors.ErrInvalidToken
	}

	claims, ok := token.Claims.(jwt.MapClaims)
	if !ok {
		return nil, apperrors.ErrInvalidToken
	}

	sub, ok := claims["sub"].(string)
	if !ok || sub == "" {
		return nil, apperrors.ErrInvalidToken
	}

	email, _ := claims["email"].(string)
	name, _ := claims["name"].(string)
	avatarURL, _ := claims["avatar_url"].(string)
	provider, _ := claims["provider"].(string)
	providerID, _ := claims["provider_id"].(string)

	return &ports.JWTClaims{
		Name:       name,
		Email:      email,
		AvatarURL:  avatarURL,
		Provider:   provider,
		ProviderID: providerID,
		Sub:        sub,
	}, nil
}
