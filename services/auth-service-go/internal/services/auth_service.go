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
	"go.uber.org/zap"
	"golang.org/x/crypto/bcrypt"
)

type AuthServiceImpl struct {
	userRepo  ports.UserRepository
	tokenRepo ports.AuthTokenRepository
	emailSvc  ports.EmailService
	tracer    trace.Tracer
	logger    *zap.Logger
}

func NewAuthService(userRepo ports.UserRepository, tokenRepo ports.AuthTokenRepository, emailSvc ports.EmailService, logger *zap.Logger) *AuthServiceImpl {
	return &AuthServiceImpl{
		userRepo:  userRepo,
		tokenRepo: tokenRepo,
		emailSvc:  emailSvc,
		tracer:    otel.Tracer("auth-service"),
		logger:    logger.With(zap.String("component", "auth_service")),
	}
}

func (s *AuthServiceImpl) GenerateMagicLink(ctx context.Context, email, name string) error {
	ctx, span := s.tracer.Start(ctx, "AuthService.GenerateMagicLink")
	defer span.End()

	s.logger.Info("magic_link_requested",
		zap.String("email", email),
		zap.String("name", name),
	)

	token, err := generateSecureToken(32)
	if err != nil {
		s.logger.Error("magic_link_generation_failed",
			zap.Error(err),
			zap.String("email", email),
			zap.String("reason", "token_generation_error"),
		)
		return fmt.Errorf("failed to generate magic link token: %w", err)
	}

	hashedToken, err := hashToken(token)
	if err != nil {
		s.logger.Error("magic_link_generation_failed",
			zap.Error(err),
			zap.String("email", email),
			zap.String("reason", "token_hash_error"),
		)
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
		s.logger.Error("magic_link_generation_failed",
			zap.Error(err),
			zap.String("email", email),
			zap.String("reason", "database_error"),
		)
		return fmt.Errorf("failed to save magic link token: %w", err)
	}

	magicLink := fmt.Sprintf("https://app.prazozero.com.br/verify-magic-link?token=%s", token)
	if err := s.emailSvc.SendMagicLink(email, magicLink); err != nil {
		s.logger.Error("magic_link_email_failed",
			zap.Error(err),
			zap.String("email", email),
		)
		return err
	}

	s.logger.Info("magic_link_sent",
		zap.String("email", email),
		zap.Time("expires_at", authToken.ExpiresAt),
	)

	return nil
}

func (s *AuthServiceImpl) VerifyMagicLink(ctx context.Context, token string) (*domain.User, error) {
	ctx, span := s.tracer.Start(ctx, "AuthService.VerifyMagicLink")
	defer span.End()

	lookupKey := generateLookupKey(token)

	authToken, err := s.tokenRepo.FindAuthTokenByLookupKey(ctx, lookupKey)
	if err != nil {
		s.logger.Warn("magic_link_verification_failed",
			zap.Error(err),
			zap.String("reason", "token_not_found"),
		)
		return nil, fmt.Errorf("%w: %v", apperrors.ErrInvalidMagicLink, err)
	}

	if !checkTokenHash(token, authToken.Token) {
		s.logger.Warn("magic_link_verification_failed",
			zap.String("email", authToken.Email),
			zap.String("reason", "invalid_hash"),
		)
		return nil, apperrors.ErrInvalidMagicLink
	}

	if err := s.tokenRepo.MarkAuthTokenAsUsed(ctx, authToken); err != nil {
		s.logger.Error("magic_link_verification_failed",
			zap.Error(err),
			zap.String("email", authToken.Email),
			zap.String("reason", "mark_used_error"),
		)
		return nil, fmt.Errorf("failed to mark token as used: %w", err)
	}

	user, err := s.findOrCreateUser(ctx, authToken.Email, authToken.Name, "", "magic_link", "")
	if err != nil {
		s.logger.Error("user_creation_failed",
			zap.Error(err),
			zap.String("email", authToken.Email),
			zap.String("method", "magic_link"),
		)
		return nil, fmt.Errorf("failed to find or create user: %w", err)
	}

	isNewUser := user.CreatedAt.After(time.Now().Add(-2 * time.Second))
	s.logger.Info("user_login_success",
		zap.String("user_id", user.ID.String()),
		zap.String("email", user.Email),
		zap.String("method", "magic_link"),
		zap.Bool("new_user", isNewUser),
	)

	return user, nil
}

func (s *AuthServiceImpl) GenerateOTP(ctx context.Context, email, name string) error {
	ctx, span := s.tracer.Start(ctx, "AuthService.GenerateOTP")
	defer span.End()

	s.logger.Info("otp_requested",
		zap.String("email", email),
		zap.String("name", name),
	)

	otp, err := generateNumericToken(6)
	if err != nil {
		s.logger.Error("otp_generation_failed",
			zap.Error(err),
			zap.String("email", email),
			zap.String("reason", "token_generation_error"),
		)
		return fmt.Errorf("failed to generate OTP: %w", err)
	}

	hashedOTP, err := hashToken(otp)
	if err != nil {
		s.logger.Error("otp_generation_failed",
			zap.Error(err),
			zap.String("email", email),
			zap.String("reason", "token_hash_error"),
		)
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
		s.logger.Error("otp_generation_failed",
			zap.Error(err),
			zap.String("email", email),
			zap.String("reason", "database_error"),
		)
		return fmt.Errorf("failed to save OTP: %w", err)
	}

	if err := s.emailSvc.SendOTP(email, otp); err != nil {
		s.logger.Error("otp_email_failed",
			zap.Error(err),
			zap.String("email", email),
		)
		return err
	}

	s.logger.Info("otp_sent",
		zap.String("email", email),
		zap.Time("expires_at", authToken.ExpiresAt),
	)

	return nil
}

func (s *AuthServiceImpl) VerifyOTP(ctx context.Context, email, otp string) (*domain.User, error) {
	ctx, span := s.tracer.Start(ctx, "AuthService.VerifyOTP")
	defer span.End()

	lookupKey := generateLookupKey(otp)

	authToken, err := s.tokenRepo.FindAuthTokenByLookupKey(ctx, lookupKey)
	if err != nil {
		s.logger.Warn("otp_verification_failed",
			zap.Error(err),
			zap.String("email", email),
			zap.String("reason", "token_not_found"),
		)
		return nil, fmt.Errorf("%w: %v", apperrors.ErrInvalidOTP, err)
	}

	if authToken.Email != email {
		s.logger.Warn("otp_verification_failed",
			zap.String("email", email),
			zap.String("token_email", authToken.Email),
			zap.String("reason", "email_mismatch"),
		)
		return nil, apperrors.ErrInvalidOTP
	}

	if !checkTokenHash(otp, authToken.Token) {
		s.logger.Warn("otp_verification_failed",
			zap.String("email", email),
			zap.String("reason", "invalid_hash"),
		)
		return nil, apperrors.ErrInvalidOTP
	}

	if err := s.tokenRepo.MarkAuthTokenAsUsed(ctx, authToken); err != nil {
		s.logger.Error("otp_verification_failed",
			zap.Error(err),
			zap.String("email", email),
			zap.String("reason", "mark_used_error"),
		)
		return nil, fmt.Errorf("failed to mark token as used: %w", err)
	}

	user, err := s.findOrCreateUser(ctx, email, authToken.Name, "", "otp", "")
	if err != nil {
		s.logger.Error("user_creation_failed",
			zap.Error(err),
			zap.String("email", email),
			zap.String("method", "otp"),
		)
		return nil, fmt.Errorf("failed to find or create user: %w", err)
	}

	isNewUser := user.CreatedAt.After(time.Now().Add(-2 * time.Second))
	s.logger.Info("user_login_success",
		zap.String("user_id", user.ID.String()),
		zap.String("email", user.Email),
		zap.String("method", "otp"),
		zap.Bool("new_user", isNewUser),
	)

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
		s.logger.Debug("existing_user_found",
			zap.String("user_id", user.ID.String()),
			zap.String("email", email),
			zap.String("provider", provider),
		)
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

	s.logger.Info("user_created",
		zap.String("user_id", createdUser.ID.String()),
		zap.String("email", createdUser.Email),
		zap.String("provider", provider),
		zap.String("name", name),
	)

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