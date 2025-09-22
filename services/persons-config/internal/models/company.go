package models

import (
	"time"

	"encoding/json"

	"github.com/google/uuid"
)

type Company struct {
	ID         uuid.UUID       `json:"id"`
	Name       string          `json:"name"`
	OwnerID    string          `json:"owner_id"`
	Status     string          `json:"status"`
	Settings   json.RawMessage `json:"settings"`
	APIKeyHash string          `json:"-"`
	CreatedAt  time.Time       `json:"created_at"`
	UpdatedAt  time.Time       `json:"updated_at"`
}

func (Company) TableName() string {
	return "tenants.companies"
}