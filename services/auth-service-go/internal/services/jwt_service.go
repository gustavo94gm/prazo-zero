package services

import (
	"context"
	"crypto/rand"
	"encoding/base64"
	"fmt"
	"time"

	"auth-service-go/internal/config"
	"auth-service-go/internal/domain"
	"auth-service-go/internal/ports"
	apperrors "auth-service-go/pkg/errors"

	"github.com/golang-jwt/jwt/v5"
)

type CustomClaims struct {
	Name       string `json:"name"`
	Email      string `json:"email"`
	AvatarURL  string `json:"avatar_url"`
	Provider   string `json:"provider"`
	ProviderID string `json:"provider_id"`
	jwt.RegisteredClaims
}

type JWTService struct {
	cfg               config.Config
	userRepo          ports.UserRepository
	refreshTokenRepo  ports.RefreshTokenRepository
}

func NewJWTService(cfg config.Config, userRepo ports.UserRepository, refreshTokenRepo ports.RefreshTokenRepository) *JWTService {
	return &JWTService{
		cfg:              cfg, 
		userRepo:         userRepo,
		refreshTokenRepo: refreshTokenRepo,
	}
}

func (s *JWTService) GenerateTokenPair(user *domain.User) (accessToken, refreshToken string, err error) {
	accessToken, err = s.GenerateToken(user)
	if err != nil {
		return "", "", fmt.Errorf("failed to generate access token: %w", err)
	}

	refreshTokenBytes := make([]byte, 32)
	if _, err := rand.Read(refreshTokenBytes); err != nil {
		return "", "", fmt.Errorf("failed to generate refresh token: %w", err)
	}
	refreshToken = base64.URLEncoding.EncodeToString(refreshTokenBytes)

	refreshTokenRecord := &domain.RefreshToken{
		UserID:    user.ID,
		Token:     refreshToken,
		ExpiresAt: time.Now().Add(s.cfg.RefreshTokenTTL),
	}

	if err := s.refreshTokenRepo.CreateRefreshToken(context.Background(), refreshTokenRecord); err != nil {
		return "", "", fmt.Errorf("failed to store refresh token: %w", err)
	}

	return accessToken, refreshToken, nil
}

func (s *JWTService) GenerateToken(user *domain.User) (string, error) {
	claims := &CustomClaims{
		Name:       user.Name,
		Email:      user.Email,
		AvatarURL:  user.AvatarURL,
		Provider:   user.Provider,
		ProviderID: user.ProviderID,
		RegisteredClaims: jwt.RegisteredClaims{
			Subject:   user.ID.String(),
			ExpiresAt: jwt.NewNumericDate(time.Now().Add(s.cfg.AccessTokenTTL)),
			IssuedAt:  jwt.NewNumericDate(time.Now()),
			NotBefore: jwt.NewNumericDate(time.Now()),
		},
	}

	token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
	return token.SignedString([]byte(s.cfg.JWTSecret))
}

func (s *JWTService) ValidateToken(tokenString string) (*domain.User, error) {
	token, err := jwt.ParseWithClaims(tokenString, &CustomClaims{}, func(token *jwt.Token) (interface{}, error) {
		return []byte(s.cfg.JWTSecret), nil
	})

	if err != nil {
		return nil, fmt.Errorf("%w: %v", apperrors.ErrInvalidToken, err)
	}

	if claims, ok := token.Claims.(*CustomClaims); ok && token.Valid {
		user, err := s.userRepo.FindUserByEmail(context.Background(), claims.Email)
		if err != nil {
			return nil, fmt.Errorf("%w: %v", apperrors.ErrUserNotFound, err)
		}
		return user, nil
	}

	return nil, apperrors.ErrInvalidToken
}

func (s *JWTService) RefreshToken(refreshToken string) (accessToken, newRefreshToken string, err error) {
	tokenRecord, err := s.refreshTokenRepo.FindRefreshTokenByToken(context.Background(), refreshToken)
	if err != nil {
		return "", "", fmt.Errorf("%w: %v", apperrors.ErrInvalidRefreshToken, err)
	}

	if err := s.refreshTokenRepo.MarkRefreshTokenAsUsed(context.Background(), tokenRecord); err != nil {
		return "", "", fmt.Errorf("failed to invalidate refresh token: %w", err)
	}

	user, err := s.userRepo.FindUserByID(context.Background(), tokenRecord.UserID.String())
	if err != nil {
		return "", "", fmt.Errorf("%w: %v", apperrors.ErrUserNotFound, err)
	}

	if user == nil {
		return "", "", apperrors.ErrUserNotFound
	}

	return s.GenerateTokenPair(user)
}