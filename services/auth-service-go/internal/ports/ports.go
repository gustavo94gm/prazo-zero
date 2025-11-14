package ports

import (
	"context"

	"auth-service-go/internal/domain"
)

type UserRepository interface {
	FindUserByEmail(ctx context.Context, email string) (*domain.User, error)
	FindUserByID(ctx context.Context, id string) (*domain.User, error)
	CreateUser(ctx context.Context, user *domain.User) (*domain.User, error)
	CheckUserByEmail(ctx context.Context, email string) (bool, error)
}

type AuthTokenRepository interface {
	CreateAuthToken(ctx context.Context, token *domain.AuthToken) error
	FindAuthTokenByToken(ctx context.Context, token string) (*domain.AuthToken, error)
	FindAuthTokenByLookupKey(ctx context.Context, lookupKey string) (*domain.AuthToken, error)
	MarkAuthTokenAsUsed(ctx context.Context, token *domain.AuthToken) error
}

type RefreshTokenRepository interface {
	CreateRefreshToken(ctx context.Context, token *domain.RefreshToken) error
	FindRefreshTokenByToken(ctx context.Context, token string) (*domain.RefreshToken, error)
	MarkRefreshTokenAsUsed(ctx context.Context, token *domain.RefreshToken) error
	RevokeAllUserTokens(ctx context.Context, userID string) error
}

type AuthService interface {
	GenerateMagicLink(ctx context.Context, email, name string) error
	VerifyMagicLink(ctx context.Context, token string) (*domain.User, error)
	GenerateOTP(ctx context.Context, email, name string) error
	VerifyOTP(ctx context.Context, email, otp string) (*domain.User, error)
	CheckUserByEmail(ctx context.Context, email string) (bool, error)
}

type JWTService interface {
	GenerateTokenPair(ctx context.Context, user *domain.User) (accessToken, refreshToken string, err error)
	GenerateToken(user *domain.User) (string, error)
	ValidateToken(ctx context.Context, tokenString string) (*domain.User, error)
	RefreshToken(ctx context.Context, refreshToken string) (accessToken, newRefreshToken string, err error)
}

type EmailService interface {
	SendMagicLink(email, link string) error
	SendOTP(email, otp string) error
}

type OAuthService interface {
	GetGoogleLoginURL(state string) string
	HandleGoogleCallback(ctx context.Context, code string) (*domain.User, error)
}

type CompanySettingsRepository interface {
	GetUserCompanySettings(ctx context.Context, userID string) (companyID string, notificationDays int, err error)
}