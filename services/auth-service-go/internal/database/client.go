package database

import (
	"log"

	"auth-service-go/internal/config"
	"auth-service-go/internal/domain"

	"gorm.io/driver/postgres"
	"gorm.io/gorm"
)

func NewClient(cfg config.Config) (*gorm.DB, error) {
	db, err := gorm.Open(postgres.Open(cfg.DBSource), &gorm.Config{})
	if err != nil {
		return nil, err
	}

	log.Println("Ensuring 'auth' schema exists...")
	if err := db.Exec("CREATE SCHEMA IF NOT EXISTS auth").Error; err != nil {
		return nil, err
	}

	log.Println("Running database auto-migrations...")
	err = db.AutoMigrate(&domain.User{}, &domain.AuthToken{}, &domain.RefreshToken{})
	if err != nil {
		return nil, err
	}

	return db, nil
}