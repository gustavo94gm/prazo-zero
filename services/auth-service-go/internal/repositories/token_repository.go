package repositories

import (
	"context"
	"time"

	"auth-service-go/internal/domain"

	"gorm.io/gorm"
)

type GormAuthTokenRepository struct {
	db *gorm.DB
}

func NewGormAuthTokenRepository(db *gorm.DB) *GormAuthTokenRepository {
	return &GormAuthTokenRepository{db: db}
}

func (r *GormAuthTokenRepository) CreateAuthToken(ctx context.Context, token *domain.AuthToken) error {
	return r.db.WithContext(ctx).Create(token).Error
}

func (r *GormAuthTokenRepository) FindAuthTokenByToken(ctx context.Context, token string) (*domain.AuthToken, error) {
	var authToken domain.AuthToken
	if err := r.db.WithContext(ctx).Where("token = ?", token).First(&authToken).Error; err != nil {
		return nil, err
	}
	return &authToken, nil
}

func (r *GormAuthTokenRepository) FindAuthTokenByLookupKey(ctx context.Context, lookupKey string) (*domain.AuthToken, error) {
	var authToken domain.AuthToken
	if err := r.db.WithContext(ctx).Where("lookup_key = ? AND used = false AND expires_at > ?", lookupKey, time.Now()).First(&authToken).Error; err != nil {
		return nil, err
	}
	return &authToken, nil
}

func (r *GormAuthTokenRepository) MarkAuthTokenAsUsed(ctx context.Context, token *domain.AuthToken) error {
	return r.db.WithContext(ctx).Model(token).Update("used", true).Error
}