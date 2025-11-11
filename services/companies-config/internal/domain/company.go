package domain

import (
	"database/sql"
	"database/sql/driver"
	"encoding/json"
	"time"

	"github.com/google/uuid"
)

type Company struct {
	ID           uuid.UUID      `gorm:"type:uuid;primary_key;default:gen_random_uuid()" json:"id"`
	Name         string         `gorm:"type:text;not null" json:"name"`
	OwnerID      string         `gorm:"type:text;not null" json:"owner_id"`
	Status       string         `gorm:"type:text;default:'active'" json:"status"`
	Settings     Settings       `gorm:"type:jsonb;default:'{}'" json:"settings"`
	APIKey   sql.NullString `gorm:"type:text" json:"-"`
	AwiseAPIToken sql.NullString `gorm:"column:awise_api_token;type:text" json:"-"`
	AwiseBranch   *string        `gorm:"column:awise_branch;type:text" json:"awise_branch,omitempty"`
	AwiseCompany  *string        `gorm:"column:awise_company;type:text" json:"awise_company,omitempty"`
	CreatedAt    time.Time      `gorm:"default:now()" json:"created_at"`
	UpdatedAt    time.Time      `gorm:"default:now()" json:"updated_at"`
	DeletedAt    sql.NullTime   `json:"deleted_at,omitempty"`
}

type Settings map[string]interface{}

// Scan implements sql.Scanner interface for JSONB
func (s *Settings) Scan(value interface{}) error {
	if value == nil {
		*s = make(Settings)
		return nil
	}

	bytes, ok := value.([]byte)
	if !ok {
		*s = make(Settings)
		return nil
	}

	result := make(Settings)
	if err := json.Unmarshal(bytes, &result); err != nil {
		return err
	}

	*s = result
	return nil
}

// Value implements driver.Valuer interface for JSONB
func (s Settings) Value() (driver.Value, error) {
	if s == nil {
		return json.Marshal(map[string]interface{}{})
	}
	return json.Marshal(s)
}

func (Company) TableName() string {
	return "tenants.companies"
}

type CompanyMember struct {
	ID          uuid.UUID    `gorm:"type:uuid;primary_key;default:gen_random_uuid()" json:"id"`
	CompanyID   uuid.UUID    `gorm:"type:uuid;not null" json:"company_id"`
	UserID      string       `gorm:"type:text;not null" json:"user_id"`
	Email       string       `gorm:"type:text;not null" json:"email"`
	DisplayName string       `gorm:"type:text" json:"display_name"`
	Status      string       `gorm:"type:text;default:'active'" json:"status"`
	JoinedAt    time.Time    `gorm:"default:now()" json:"joined_at"`
	InvitedBy   string       `gorm:"type:text" json:"invited_by,omitempty"`
	InvitedAt   sql.NullTime `json:"invited_at,omitempty"`
	CreatedAt   time.Time    `gorm:"default:now()" json:"created_at"`
	UpdatedAt   time.Time    `gorm:"default:now()" json:"updated_at"`
}

func (CompanyMember) TableName() string {
	return "tenants.company_members"
}

type CompanyInvite struct {
	ID          uuid.UUID    `gorm:"type:uuid;primary_key;default:gen_random_uuid()" json:"id"`
	CompanyID   uuid.UUID    `gorm:"type:uuid;not null" json:"company_id"`
	Email       string       `gorm:"type:text;not null" json:"email"`
	InvitedBy   string       `gorm:"type:text;not null" json:"invited_by"`
	InviteToken string       `gorm:"type:text;unique;not null" json:"-"`
	Status      string       `gorm:"type:text;default:'pending'" json:"status"`
	ExpiresAt   time.Time    `gorm:"not null" json:"expires_at"`
	AcceptedAt  sql.NullTime `json:"accepted_at,omitempty"`
	CreatedAt   time.Time    `gorm:"default:now()" json:"created_at"`
}

func (CompanyInvite) TableName() string {
	return "tenants.company_invites"
}
