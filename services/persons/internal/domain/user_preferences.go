package domain

import (
	"time"

	"github.com/google/uuid"
)

type UserPreferences struct {
	ID                 uuid.UUID `gorm:"type:uuid;primary_key;default:gen_random_uuid()" json:"id"`
	UserID             uuid.UUID `gorm:"type:uuid;not null;uniqueIndex" json:"userId"`
	Theme              string    `gorm:"type:varchar(20);not null;default:'light'" json:"theme"`
	Language           string    `gorm:"type:varchar(10);not null;default:'pt-BR'" json:"language"`
	Timezone           string    `gorm:"type:varchar(50);not null;default:'America/Sao_Paulo'" json:"timezone"`
	AdditionalSettings string    `gorm:"type:jsonb;not null;default:'{}'" json:"additionalSettings"`
	CreatedAt          time.Time `json:"createdAt"`
	UpdatedAt          time.Time `json:"updatedAt"`
}

func (UserPreferences) TableName() string {
	return "auth.user_preferences"
}

type UserPreferencesRequest struct {
	Theme              string                 `json:"theme" binding:"omitempty,oneof=light dark auto"`
	Language           string                 `json:"language" binding:"omitempty,oneof=pt-BR en-US es-ES"`
	Timezone           string                 `json:"timezone"`
	AdditionalSettings map[string]interface{} `json:"additionalSettings"`
}

type UserPreferencesResponse struct {
	ID                 string                 `json:"id"`
	UserID             string                 `json:"userId"`
	Theme              string                 `json:"theme"`
	Language           string                 `json:"language"`
	Timezone           string                 `json:"timezone"`
	AdditionalSettings map[string]interface{} `json:"additionalSettings"`
	CreatedAt          time.Time              `json:"createdAt"`
	UpdatedAt          time.Time              `json:"updatedAt"`
}
