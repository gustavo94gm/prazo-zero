package errors

import "errors"

// Authentication errors
var (
	ErrInvalidToken       = errors.New("invalid token")
	ErrTokenExpired       = errors.New("token expired")
	ErrInvalidCredentials = errors.New("invalid credentials")
)

// User errors
var (
	ErrUserNotFound      = errors.New("user not found")
	ErrUserAlreadyExists = errors.New("user already exists")
	ErrDuplicateEmail    = errors.New("email already registered")
)

// Magic Link / OTP errors
var (
	ErrInvalidMagicLink = errors.New("invalid or expired magic link")
	ErrInvalidOTP       = errors.New("invalid or expired OTP")
	ErrOTPExpired       = errors.New("OTP has expired")
	ErrMagicLinkExpired = errors.New("magic link has expired")
)

// Refresh Token errors
var (
	ErrInvalidRefreshToken = errors.New("invalid refresh token")
	ErrRefreshTokenExpired = errors.New("refresh token expired")
	ErrRefreshTokenUsed    = errors.New("refresh token already used")
)

// Validation errors
var (
	ErrInvalidEmail    = errors.New("invalid email format")
	ErrInvalidInput    = errors.New("invalid input")
	ErrMissingRequired = errors.New("missing required field")
	ErrMissingToken    = errors.New("token is required")
)