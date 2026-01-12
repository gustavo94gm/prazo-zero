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
	"go.uber.org/zap"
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
	logger            *zap.Logger
}

func NewJWTService(cfg config.Config, userRepo ports.UserRepository, refreshTokenRepo ports.RefreshTokenRepository, logger *zap.Logger) *JWTService {
	return &JWTService{
		cfg:              cfg, 
		userRepo:         userRepo,
		refreshTokenRepo: refreshTokenRepo,
		logger:           logger.With(zap.String("component", "jwt_service")),
	}
}

func (s *JWTService) GenerateTokenPair(ctx context.Context, user *domain.User) (accessToken, refreshToken string, err error) {
	accessToken, err = s.GenerateToken(user)
	if err != nil {
		s.logger.Error("access_token_generation_failed",
			zap.Error(err),
			zap.String("user_id", user.ID.String()),
		)
		return "", "", fmt.Errorf("failed to generate access token: %w", err)
	}

	refreshTokenBytes := make([]byte, 32)
	if _, err := rand.Read(refreshTokenBytes); err != nil {
		s.logger.Error("refresh_token_generation_failed",
			zap.Error(err),
			zap.String("user_id", user.ID.String()),
		)
		return "", "", fmt.Errorf("failed to generate refresh token: %w", err)
	}
	refreshToken = base64.URLEncoding.EncodeToString(refreshTokenBytes)

	refreshTokenRecord := &domain.RefreshToken{
		UserID:    user.ID,
		Token:     refreshToken,
		ExpiresAt: time.Now().Add(s.cfg.RefreshTokenTTL),
	}

	if err := s.refreshTokenRepo.CreateRefreshToken(ctx, refreshTokenRecord); err != nil {
		s.logger.Error("refresh_token_storage_failed",
			zap.Error(err),
			zap.String("user_id", user.ID.String()),
		)
		return "", "", fmt.Errorf("failed to store refresh token: %w", err)
	}

	s.logger.Info("token_pair_generated",
		zap.String("user_id", user.ID.String()),
		zap.String("email", user.Email),
		zap.Duration("access_token_ttl", s.cfg.AccessTokenTTL),
		zap.Duration("refresh_token_ttl", s.cfg.RefreshTokenTTL),
	)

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

func (s *JWTService) ValidateToken(ctx context.Context, tokenString string) (*domain.User, error) {
	token, err := jwt.ParseWithClaims(tokenString, &CustomClaims{}, func(token *jwt.Token) (interface{}, error) {
		return []byte(s.cfg.JWTSecret), nil
	})

	if err != nil {
		s.logger.Warn("token_validation_failed",
			zap.Error(err),
			zap.String("reason", "parse_error"),
		)
		return nil, fmt.Errorf("%w: %v", apperrors.ErrInvalidToken, err)
	}

	if claims, ok := token.Claims.(*CustomClaims); ok && token.Valid {
		user, err := s.userRepo.FindUserByEmail(ctx, claims.Email)
		if err != nil {
			s.logger.Warn("token_validation_failed",
				zap.Error(err),
				zap.String("email", claims.Email),
				zap.String("reason", "user_not_found"),
			)
			return nil, fmt.Errorf("%w: %v", apperrors.ErrUserNotFound, err)
		}
		s.logger.Debug("token_validated",
			zap.String("user_id", user.ID.String()),
			zap.String("email", user.Email),
		)
		return user, nil
	}

	s.logger.Warn("token_validation_failed",
		zap.String("reason", "invalid_claims"),
	)
	return nil, apperrors.ErrInvalidToken
}

func (s *JWTService) RefreshToken(ctx context.Context, refreshToken string) (accessToken, newRefreshToken string, err error) {
	tokenRecord, err := s.refreshTokenRepo.FindRefreshTokenByToken(ctx, refreshToken)
	if err != nil {
		s.logger.Warn("refresh_token_validation_failed",
			zap.Error(err),
			zap.String("reason", "token_not_found"),
		)
		return "", "", fmt.Errorf("%w: %v", apperrors.ErrInvalidRefreshToken, err)
	}

	if err := s.refreshTokenRepo.MarkRefreshTokenAsUsed(ctx, tokenRecord); err != nil {
		s.logger.Error("refresh_token_invalidation_failed",
			zap.Error(err),
			zap.String("user_id", tokenRecord.UserID.String()),
		)
		return "", "", fmt.Errorf("failed to invalidate refresh token: %w", err)
	}

	user, err := s.userRepo.FindUserByID(ctx, tokenRecord.UserID.String())
	if err != nil {
		s.logger.Error("refresh_token_user_lookup_failed",
			zap.Error(err),
			zap.String("user_id", tokenRecord.UserID.String()),
		)
		return "", "", fmt.Errorf("%w: %v", apperrors.ErrUserNotFound, err)
	}

	if user == nil {
		s.logger.Warn("refresh_token_validation_failed",
			zap.String("user_id", tokenRecord.UserID.String()),
			zap.String("reason", "user_not_found"),
		)
		return "", "", apperrors.ErrUserNotFound
	}

	s.logger.Info("refresh_token_used",
		zap.String("user_id", user.ID.String()),
		zap.String("email", user.Email),
	)

	return s.GenerateTokenPair(ctx, user)
}