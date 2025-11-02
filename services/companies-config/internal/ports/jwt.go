package ports

import (
	"context"
)

// JWTClaims representa os claims do JWT
type JWTClaims struct {
	Name       string `json:"name"`
	Email      string `json:"email"`
	AvatarURL  string `json:"avatar_url"`
	Provider   string `json:"provider"`
	ProviderID string `json:"provider_id"`
	Sub        string `json:"sub"` // User ID
}

// JWTService define a interface para validação de JWT
type JWTService interface {
	ValidateToken(ctx context.Context, tokenString string) (*JWTClaims, error)
}
