package services

import (
	"context"
	"encoding/json"
	"fmt"
	"io"
	"net/http"

	"auth-service-go/internal/config"
	"auth-service-go/internal/domain"
	"auth-service-go/internal/ports"

	"go.uber.org/zap"
	"golang.org/x/oauth2"
	"golang.org/x/oauth2/google"
)

type GoogleOAuthService struct {
	oauthConfig *oauth2.Config
	userRepo    ports.UserRepository
	logger      *zap.Logger
}

func NewGoogleOAuthService(cfg config.Config, userRepo ports.UserRepository, logger *zap.Logger) *GoogleOAuthService {
	return &GoogleOAuthService{
		oauthConfig: &oauth2.Config{
			ClientID:     cfg.GoogleOAuthClientID,
			ClientSecret: cfg.GoogleOAuthClientSecret,
			RedirectURL:  cfg.GoogleOAuthRedirectURL,
			Scopes:       []string{"https://www.googleapis.com/auth/userinfo.email", "https://www.googleapis.com/auth/userinfo.profile"},
			Endpoint:     google.Endpoint,
		},
		userRepo: userRepo,
		logger:   logger.With(zap.String("component", "oauth_service")),
	}
}

func (s *GoogleOAuthService) GetGoogleLoginURL(state string) string {
	// Business metric: OAuth flow initiated
	s.logger.Info("oauth_login_initiated",
		zap.String("provider", "google"),
		zap.String("state", state),
	)
	return s.oauthConfig.AuthCodeURL(state)
}

func (s *GoogleOAuthService) HandleGoogleCallback(ctx context.Context, code string) (*domain.User, error) {
	token, err := s.oauthConfig.Exchange(ctx, code)
	if err != nil {
		s.logger.Error("oauth_token_exchange_failed",
			zap.Error(err),
			zap.String("provider", "google"),
		)
		return nil, fmt.Errorf("failed to exchange code for token: %w", err)
	}

	response, err := http.Get("https://www.googleapis.com/oauth2/v2/userinfo?access_token=" + token.AccessToken)
	if err != nil {
		s.logger.Error("oauth_userinfo_fetch_failed",
			zap.Error(err),
			zap.String("provider", "google"),
		)
		return nil, fmt.Errorf("failed to get user info: %w", err)
	}
	defer response.Body.Close()

	body, err := io.ReadAll(response.Body)
	if err != nil {
		s.logger.Error("oauth_userinfo_read_failed",
			zap.Error(err),
			zap.String("provider", "google"),
		)
		return nil, fmt.Errorf("failed to read user info response: %w", err)
	}

	var userInfo struct {
		ID      string `json:"id"`
		Email   string `json:"email"`
		Name    string `json:"name"`
		Picture string `json:"picture"`
	}

	if err := json.Unmarshal(body, &userInfo); err != nil {
		s.logger.Error("oauth_userinfo_parse_failed",
			zap.Error(err),
			zap.String("provider", "google"),
		)
		return nil, fmt.Errorf("failed to unmarshal user info: %w", err)
	}

	s.logger.Info("oauth_userinfo_retrieved",
		zap.String("provider", "google"),
		zap.String("email", userInfo.Email),
		zap.String("provider_id", userInfo.ID),
	)

	user, err := s.userRepo.FindUserByEmail(ctx, userInfo.Email)
	if err != nil {
		s.logger.Error("oauth_user_lookup_failed",
			zap.Error(err),
			zap.String("email", userInfo.Email),
			zap.String("provider", "google"),
		)
		return nil, err
	}

	if user != nil {
		s.logger.Info("user_login_success",
			zap.String("user_id", user.ID.String()),
			zap.String("email", user.Email),
			zap.String("method", "google_oauth"),
			zap.Bool("new_user", false),
		)
		return user, nil
	}

	newUser := &domain.User{
		Email:      userInfo.Email,
		Name:       userInfo.Name,
		AvatarURL:  userInfo.Picture,
		Provider:   "google",
		ProviderID: userInfo.ID,
	}

	createdUser, err := s.userRepo.CreateUser(ctx, newUser)
	if err != nil {
		s.logger.Error("oauth_user_creation_failed",
			zap.Error(err),
			zap.String("email", userInfo.Email),
			zap.String("provider", "google"),
		)
		return nil, err
	}

	s.logger.Info("user_created",
		zap.String("user_id", createdUser.ID.String()),
		zap.String("email", createdUser.Email),
		zap.String("provider", "google"),
		zap.String("name", createdUser.Name),
	)

	s.logger.Info("user_login_success",
		zap.String("user_id", createdUser.ID.String()),
		zap.String("email", createdUser.Email),
		zap.String("method", "google_oauth"),
		zap.Bool("new_user", true),
	)

	return createdUser, nil
}