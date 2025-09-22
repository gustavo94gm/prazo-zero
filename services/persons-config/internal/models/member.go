package models

import (
	"time"

	"github.com/google/uuid"
)

type CompanyMember struct {
	ID          uuid.UUID `json:"id" gorm:"type:uuid;primary_key;default:gen_random_uuid()"`
	CompanyID   uuid.UUID `json:"company_id" gorm:"not null;index"`
	UserID      string    `json:"user_id" gorm:"not null"`
	Email       string    `json:"email" gorm:"not null"`
	DisplayName string    `json:"display_name"`
	Status      string    `json:"status" gorm:"default:'active'"`
	JoinedAt    time.Time `json:"joined_at"`
	InvitedBy   string    `json:"invited_by"`
	InvitedAt   time.Time `json:"invited_at"`
	CreatedAt   time.Time `json:"created_at"`
	UpdatedAt   time.Time `json:"updated_at"`
}

func (CompanyMember) TableName() string {
	return "tenants.company_members"
}