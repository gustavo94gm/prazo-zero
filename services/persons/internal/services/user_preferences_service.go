package services

import (
	"context"
	"encoding/json"
	"fmt"

	"persons/internal/domain"
	"persons/internal/ports"
	"persons/pkg/errors"

	"github.com/google/uuid"
	"go.uber.org/zap"
)

type UserPreferencesServiceImpl struct {
	repo   ports.UserPreferencesRepository
	logger *zap.Logger
}

func NewUserPreferencesService(repo ports.UserPreferencesRepository, logger *zap.Logger) *UserPreferencesServiceImpl {
	return &UserPreferencesServiceImpl{
		repo:   repo,
		logger: logger.With(zap.String("service", "user-preferences")),
	}
}

func (s *UserPreferencesServiceImpl) GetUserPreferences(ctx context.Context, userID uuid.UUID) (*domain.UserPreferences, error) {
	s.logger.Info("fetching user preferences",
		zap.String("user_id", userID.String()),
	)

	preferences, err := s.repo.FindByUserID(ctx, userID)
	if err != nil {
		s.logger.Error("failed to fetch user preferences",
			zap.String("user_id", userID.String()),
			zap.Error(err),
		)
		return nil, fmt.Errorf("failed to fetch preferences: %w", err)
	}

	if preferences == nil {
		s.logger.Info("no preferences found for user, returning defaults",
			zap.String("user_id", userID.String()),
		)
		return s.getDefaultPreferences(userID), nil
	}

	return preferences, nil
}

func (s *UserPreferencesServiceImpl) CreateUserPreferences(ctx context.Context, userID uuid.UUID, req *domain.UserPreferencesRequest) (*domain.UserPreferences, error) {
	s.logger.Info("creating user preferences",
		zap.String("user_id", userID.String()),
	)

	existing, err := s.repo.FindByUserID(ctx, userID)
	if err != nil {
		return nil, fmt.Errorf("failed to check existing preferences: %w", err)
	}

	if existing != nil {
		return nil, errors.ErrPreferencesAlreadyExist
	}

	preferences := &domain.UserPreferences{
		UserID:   userID,
		Theme:    s.getOrDefault(req.Theme, "light"),
		Language: s.getOrDefault(req.Language, "pt-BR"),
		Timezone: s.getOrDefault(req.Timezone, "America/Sao_Paulo"),
	}

	if req.AdditionalSettings != nil {
		additionalJSON, err := json.Marshal(req.AdditionalSettings)
		if err != nil {
			return nil, fmt.Errorf("failed to marshal additional settings: %w", err)
		}
		preferences.AdditionalSettings = string(additionalJSON)
	} else {
		preferences.AdditionalSettings = "{}"
	}

	created, err := s.repo.Create(ctx, preferences)
	if err != nil {
		s.logger.Error("failed to create user preferences",
			zap.String("user_id", userID.String()),
			zap.Error(err),
		)
		return nil, fmt.Errorf("failed to create preferences: %w", err)
	}

	s.logger.Info("user preferences created successfully",
		zap.String("user_id", userID.String()),
		zap.String("preferences_id", created.ID.String()),
	)

	return created, nil
}

func (s *UserPreferencesServiceImpl) UpdateUserPreferences(ctx context.Context, userID uuid.UUID, req *domain.UserPreferencesRequest) (*domain.UserPreferences, error) {
	s.logger.Info("updating user preferences",
		zap.String("user_id", userID.String()),
	)

	preferences, err := s.repo.FindByUserID(ctx, userID)
	if err != nil {
		return nil, fmt.Errorf("failed to fetch preferences: %w", err)
	}

	if preferences == nil {
		s.logger.Info("preferences not found, creating new",
			zap.String("user_id", userID.String()),
		)
		return s.CreateUserPreferences(ctx, userID, req)
	}

	if req.Theme != "" {
		preferences.Theme = req.Theme
	}
	if req.Language != "" {
		preferences.Language = req.Language
	}
	if req.Timezone != "" {
		preferences.Timezone = req.Timezone
	}

	if req.AdditionalSettings != nil {
		additionalJSON, err := json.Marshal(req.AdditionalSettings)
		if err != nil {
			return nil, fmt.Errorf("failed to marshal additional settings: %w", err)
		}
		preferences.AdditionalSettings = string(additionalJSON)
	}

	updated, err := s.repo.Update(ctx, preferences)
	if err != nil {
		s.logger.Error("failed to update user preferences",
			zap.String("user_id", userID.String()),
			zap.Error(err),
		)
		return nil, fmt.Errorf("failed to update preferences: %w", err)
	}

	s.logger.Info("user preferences updated successfully",
		zap.String("user_id", userID.String()),
		zap.String("preferences_id", updated.ID.String()),
	)

	return updated, nil
}

func (s *UserPreferencesServiceImpl) getDefaultPreferences(userID uuid.UUID) *domain.UserPreferences {
	return &domain.UserPreferences{
		UserID:             userID,
		Theme:              "light",
		Language:           "pt-BR",
		Timezone:           "America/Sao_Paulo",
		AdditionalSettings: "{}",
	}
}

func (s *UserPreferencesServiceImpl) getOrDefault(value, defaultValue string) string {
	if value == "" {
		return defaultValue
	}
	return value
}
