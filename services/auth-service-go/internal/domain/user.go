package domain

import (
	"time"

	"github.com/google/uuid"
)

type User struct {
	ID         uuid.UUID `gorm:"type:uuid;primary_key;default:gen_random_uuid()"`
	Name       string    `gorm:"size:255"`
	Email      string    `gorm:"size:255;uniqueIndex;not null"`
	AvatarURL  string    `gorm:"size:255"`
	Provider   string    `gorm:"size:50"`
	ProviderID string    `gorm:"size:255"`
	CreatedAt  time.Time
	UpdatedAt  time.Time
}

func (User) TableName() string {
	return "auth.users"
}

type AuthToken struct {
	ID        uuid.UUID `gorm:"type:uuid;primary_key;default:gen_random_uuid()"`
	Email     string    `gorm:"size:255;not null"`
	Name      string    `gorm:"size:255"`
	Token     string    `gorm:"size:255;not null"`
	LookupKey string    `gorm:"size:255;uniqueIndex;not null"`
	Type      string    `gorm:"size:50;not null"`
	ExpiresAt time.Time `gorm:"not null"`
	Used      bool      `gorm:"default:false"`
	CreatedAt time.Time
	UpdatedAt time.Time
}

func (AuthToken) TableName() string {
	return "auth.auth_tokens"
}

type RefreshToken struct {
	ID        uuid.UUID `gorm:"type:uuid;primary_key;default:gen_random_uuid()"`
	UserID    uuid.UUID `gorm:"type:uuid;not null;index"`
	Token     string    `gorm:"size:255;uniqueIndex;not null"`
	ExpiresAt time.Time `gorm:"not null"`
	Used      bool      `gorm:"default:false"`
	CreatedAt time.Time
	UpdatedAt time.Time
}

func (RefreshToken) TableName() string {
	return "auth.refresh_tokens"
}