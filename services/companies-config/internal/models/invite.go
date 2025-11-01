package models

import (
	"time"

	"github.com/google/uuid"
)

type CompanyInvite struct {
	ID          uuid.UUID `json:"id" gorm:"type:uuid;primary_key;default:gen_random_uuid()"`
	CompanyID   uuid.UUID `json:"company_id" gorm:"not null;index"`
	Email       string    `json:"email" gorm:"not null"`
	InvitedBy   string    `json:"invited_by" gorm:"not null"`
	InviteToken string    `json:"-" gorm:"uniqueIndex"`
	Status      string    `json:"status" gorm:"default:'pending'"`
	ExpiresAt   time.Time `json:"expires_at" gorm:"not null"`
	AcceptedAt  time.Time `json:"accepted_at"`
	CreatedAt   time.Time `json:"created_at"`
}

func (CompanyInvite) TableName() string {
	return "tenants.company_invites"
}