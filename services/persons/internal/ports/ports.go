package ports

import (
	"context"

	"persons/internal/domain"

	"github.com/google/uuid"
)

type UserPreferencesRepository interface {
	FindByUserID(ctx context.Context, userID uuid.UUID) (*domain.UserPreferences, error)
	Create(ctx context.Context, preferences *domain.UserPreferences) (*domain.UserPreferences, error)
	Update(ctx context.Context, preferences *domain.UserPreferences) (*domain.UserPreferences, error)
}

type UserPreferencesService interface {
	GetUserPreferences(ctx context.Context, userID uuid.UUID) (*domain.UserPreferences, error)
	CreateUserPreferences(ctx context.Context, userID uuid.UUID, req *domain.UserPreferencesRequest) (*domain.UserPreferences, error)
	UpdateUserPreferences(ctx context.Context, userID uuid.UUID, req *domain.UserPreferencesRequest) (*domain.UserPreferences, error)
}

type JWTService interface {
	ValidateToken(ctx context.Context, tokenString string) (uuid.UUID, error)
}
