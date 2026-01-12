package repositories

import (
	"context"
	"time"

	"auth-service-go/internal/domain"

	"go.opentelemetry.io/otel"
	"go.opentelemetry.io/otel/trace"
	"gorm.io/gorm"
)

type GormRefreshTokenRepository struct {
	db     *gorm.DB
	tracer trace.Tracer
}

func NewGormRefreshTokenRepository(db *gorm.DB) *GormRefreshTokenRepository {
	return &GormRefreshTokenRepository{
		db:     db,
		tracer: otel.Tracer("refresh-token-repository"),
	}
}

func (r *GormRefreshTokenRepository) CreateRefreshToken(ctx context.Context, token *domain.RefreshToken) error {
	ctx, span := r.tracer.Start(ctx, "RefreshTokenRepository.CreateRefreshToken")
	defer span.End()

	return r.db.WithContext(ctx).Create(token).Error
}

func (r *GormRefreshTokenRepository) FindRefreshTokenByToken(ctx context.Context, token string) (*domain.RefreshToken, error) {
	ctx, span := r.tracer.Start(ctx, "RefreshTokenRepository.FindRefreshTokenByToken")
	defer span.End()

	var refreshToken domain.RefreshToken
	if err := r.db.WithContext(ctx).Where("token = ? AND used = false AND expires_at > ?", token, time.Now()).First(&refreshToken).Error; err != nil {
		return nil, err
	}
	return &refreshToken, nil
}

func (r *GormRefreshTokenRepository) MarkRefreshTokenAsUsed(ctx context.Context, token *domain.RefreshToken) error {
	ctx, span := r.tracer.Start(ctx, "RefreshTokenRepository.MarkRefreshTokenAsUsed")
	defer span.End()

	return r.db.WithContext(ctx).Model(token).Update("used", true).Error
}

func (r *GormRefreshTokenRepository) RevokeAllUserTokens(ctx context.Context, userID string) error {
	ctx, span := r.tracer.Start(ctx, "RefreshTokenRepository.RevokeAllUserTokens")
	defer span.End()

	return r.db.WithContext(ctx).Model(&domain.RefreshToken{}).Where("user_id = ?", userID).Update("used", true).Error
}