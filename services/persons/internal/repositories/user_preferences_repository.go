package repositories

import (
	"context"
	"errors"

	"persons/internal/domain"

	"github.com/google/uuid"
	"go.opentelemetry.io/otel"
	"go.opentelemetry.io/otel/trace"
	"gorm.io/gorm"
)

type GormUserPreferencesRepository struct {
	db     *gorm.DB
	tracer trace.Tracer
}

func NewGormUserPreferencesRepository(db *gorm.DB) *GormUserPreferencesRepository {
	return &GormUserPreferencesRepository{
		db:     db,
		tracer: otel.Tracer("user-preferences-repository"),
	}
}

func (r *GormUserPreferencesRepository) FindByUserID(ctx context.Context, userID uuid.UUID) (*domain.UserPreferences, error) {
	ctx, span := r.tracer.Start(ctx, "UserPreferencesRepository.FindByUserID")
	defer span.End()

	var preferences domain.UserPreferences
	if err := r.db.WithContext(ctx).Where("user_id = ?", userID).First(&preferences).Error; err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, nil
		}
		return nil, err
	}
	return &preferences, nil
}

func (r *GormUserPreferencesRepository) Create(ctx context.Context, preferences *domain.UserPreferences) (*domain.UserPreferences, error) {
	ctx, span := r.tracer.Start(ctx, "UserPreferencesRepository.Create")
	defer span.End()

	if err := r.db.WithContext(ctx).Create(preferences).Error; err != nil {
		return nil, err
	}
	return preferences, nil
}

func (r *GormUserPreferencesRepository) Update(ctx context.Context, preferences *domain.UserPreferences) (*domain.UserPreferences, error) {
	ctx, span := r.tracer.Start(ctx, "UserPreferencesRepository.Update")
	defer span.End()

	if err := r.db.WithContext(ctx).Save(preferences).Error; err != nil {
		return nil, err
	}
	return preferences, nil
}
