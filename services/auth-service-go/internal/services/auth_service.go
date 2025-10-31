package services

import (
	"context"
	"crypto/rand"
	"crypto/sha256"
	"encoding/hex"
	"fmt"
	"math/big"
	"time"

	"auth-service-go/internal/domain"
	"auth-service-go/internal/ports"
	apperrors "auth-service-go/pkg/errors"

	"go.opentelemetry.io/otel"
	"go.opentelemetry.io/otel/trace"
	"golang.org/x/crypto/bcrypt"
)

type AuthServiceImpl struct {
	userRepo  ports.UserRepository
	tokenRepo ports.AuthTokenRepository
	emailSvc  ports.EmailService
	tracer    trace.Tracer
}

func NewAuthService(userRepo ports.UserRepository, tokenRepo ports.AuthTokenRepository, emailSvc ports.EmailService) *AuthServiceImpl {
	return &AuthServiceImpl{
		userRepo:  userRepo,
		tokenRepo: tokenRepo,
		emailSvc:  emailSvc,
		tracer:    otel.Tracer("auth-service"),
	}
}

func (s *AuthServiceImpl) GenerateMagicLink(ctx context.Context, email, name string) error {
	ctx, span := s.tracer.Start(ctx, "AuthService.GenerateMagicLink")
	defer span.End()

	token, err := generateSecureToken(32)
	if err != nil {
		return fmt.Errorf("failed to generate magic link token: %w", err)
	}

	hashedToken, err := hashToken(token)
	if err != nil {
		return fmt.Errorf("failed to hash magic link token: %w", err)
	}

	lookupKey := generateLookupKey(token)

	authToken := &domain.AuthToken{
		Email:     email,
		Name:      name,
		Token:     hashedToken,
		LookupKey: lookupKey,
		Type:      "magic_link",
		ExpiresAt: time.Now().Add(15 * time.Minute),
	}

	if err := s.tokenRepo.CreateAuthToken(ctx, authToken); err != nil {
		return fmt.Errorf("failed to save magic link token: %w", err)
	}

	magicLink := fmt.Sprintf("https://app.prazozero.com.br/verify-magic-link?token=%s", token)
	return s.emailSvc.SendMagicLink(email, magicLink)
}

func (s *AuthServiceImpl) VerifyMagicLink(ctx context.Context, token string) (*domain.User, error) {
	ctx, span := s.tracer.Start(ctx, "AuthService.VerifyMagicLink")
	defer span.End()

	lookupKey := generateLookupKey(token)

	authToken, err := s.tokenRepo.FindAuthTokenByLookupKey(ctx, lookupKey)
	if err != nil {
		return nil, fmt.Errorf("%w: %v", apperrors.ErrInvalidMagicLink, err)
	}

	if !checkTokenHash(token, authToken.Token) {
		return nil, apperrors.ErrInvalidMagicLink
	}

	if err := s.tokenRepo.MarkAuthTokenAsUsed(ctx, authToken); err != nil {
		return nil, fmt.Errorf("failed to mark token as used: %w", err)
	}

	user, err := s.findOrCreateUser(ctx, authToken.Email, authToken.Name, "", "magic_link", "")
	if err != nil {
		return nil, fmt.Errorf("failed to find or create user: %w", err)
	}

	return user, nil
}

func (s *AuthServiceImpl) GenerateOTP(ctx context.Context, email, name string) error {
	ctx, span := s.tracer.Start(ctx, "AuthService.GenerateOTP")
	defer span.End()

	otp, err := generateNumericToken(6)
	if err != nil {
		return fmt.Errorf("failed to generate OTP: %w", err)
	}

	hashedOTP, err := hashToken(otp)
	if err != nil {
		return fmt.Errorf("failed to hash OTP: %w", err)
	}

	lookupKey := generateLookupKey(otp)

	authToken := &domain.AuthToken{
		Email:     email,
		Name:      name,
		Token:     hashedOTP,
		LookupKey: lookupKey,
		Type:      "otp",
		ExpiresAt: time.Now().Add(5 * time.Minute),
	}

	if err := s.tokenRepo.CreateAuthToken(ctx, authToken); err != nil {
		return fmt.Errorf("failed to save OTP: %w", err)
	}

	return s.emailSvc.SendOTP(email, otp)
}

func (s *AuthServiceImpl) VerifyOTP(ctx context.Context, email, otp string) (*domain.User, error) {
	ctx, span := s.tracer.Start(ctx, "AuthService.VerifyOTP")
	defer span.End()

	lookupKey := generateLookupKey(otp)

	authToken, err := s.tokenRepo.FindAuthTokenByLookupKey(ctx, lookupKey)
	if err != nil {
		return nil, fmt.Errorf("%w: %v", apperrors.ErrInvalidOTP, err)
	}

	if authToken.Email != email {
		return nil, apperrors.ErrInvalidOTP
	}

	if !checkTokenHash(otp, authToken.Token) {
		return nil, apperrors.ErrInvalidOTP
	}

	if err := s.tokenRepo.MarkAuthTokenAsUsed(ctx, authToken); err != nil {
		return nil, fmt.Errorf("failed to mark token as used: %w", err)
	}

	user, err := s.findOrCreateUser(ctx, email, authToken.Name, "", "otp", "")
	if err != nil {
		return nil, fmt.Errorf("failed to find or create user: %w", err)
	}

	return user, nil
}

func (s *AuthServiceImpl) CheckUserByEmail(ctx context.Context, email string) (bool, error) {
	ctx, span := s.tracer.Start(ctx, "AuthService.CheckUserByEmail")
	defer span.End()

	return s.userRepo.CheckUserByEmail(ctx, email)
}

func (s *AuthServiceImpl) findOrCreateUser(ctx context.Context, email, name, avatarURL, provider, providerID string) (*domain.User, error) {
	ctx, span := s.tracer.Start(ctx, "AuthService.findOrCreateUser")
	defer span.End()

	user, err := s.userRepo.FindUserByEmail(ctx, email)
	if err != nil {
		return nil, fmt.Errorf("failed to search for user: %w", err)
	}

	if user != nil {
		return user, nil
	}

	newUser := &domain.User{
		Email:      email,
		Name:       name,
		AvatarURL:  avatarURL,
		Provider:   provider,
		ProviderID: providerID,
	}

	createdUser, err := s.userRepo.CreateUser(ctx, newUser)
	if err != nil {
		return nil, fmt.Errorf("failed to create user: %w", err)
	}

	return createdUser, nil
}

func generateSecureToken(length int) (string, error) {
	b := make([]byte, length)
	if _, err := rand.Read(b); err != nil {
		return "", err
	}
	return hex.EncodeToString(b), nil
}

func generateNumericToken(length int) (string, error) {
	const charset = "0123456789"
	b := make([]byte, length)
	for i := range b {
		num, err := rand.Int(rand.Reader, big.NewInt(int64(len(charset))))
		if err != nil {
			return "", err
		}
		b[i] = charset[num.Int64()]
	}
	return string(b), nil
}

func hashToken(token string) (string, error) {
	bytes, err := bcrypt.GenerateFromPassword([]byte(token), bcrypt.DefaultCost)
	return string(bytes), err
}

func generateLookupKey(token string) string {
	// Usa SHA-256 para lookup key (não precisa ser bcrypt porque não é para verificação de senha)
	hash := sha256.Sum256([]byte(token))
	return hex.EncodeToString(hash[:])
}

func checkTokenHash(token, hash string) bool {
	err := bcrypt.CompareHashAndPassword([]byte(hash), []byte(token))
	return err == nil
}