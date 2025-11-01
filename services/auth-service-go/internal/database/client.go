package database

import (
	"log"
	"time"

	"auth-service-go/internal/config"
	"auth-service-go/internal/domain"

	"gorm.io/driver/postgres"
	"gorm.io/gorm"
)

func NewClient(cfg config.Config) (*gorm.DB, error) {
	db, err := gorm.Open(postgres.Open(cfg.DBSource), &gorm.Config{
		PrepareStmt:            true,
		SkipDefaultTransaction: true,
	})
	if err != nil {
		return nil, err
	}

	log.Println("Ensuring 'auth' schema exists...")
	if err := db.Exec("CREATE SCHEMA IF NOT EXISTS auth").Error; err != nil {
		return nil, err
	}

	sqlDB, err := db.DB()
	if err != nil {
		return nil, err
	}

	sqlDB.SetMaxIdleConns(10)

	sqlDB.SetMaxOpenConns(100)

	sqlDB.SetConnMaxLifetime(time.Hour)

	sqlDB.SetConnMaxIdleTime(10 * time.Minute)

	log.Println("Database connection pool configured:",
		"MaxIdleConns=10,",
		"MaxOpenConns=100,",
		"ConnMaxLifetime=1h,",
		"ConnMaxIdleTime=10m")

	log.Println("Running database auto-migrations...")
	err = db.AutoMigrate(&domain.User{}, &domain.AuthToken{}, &domain.RefreshToken{})
	if err != nil {
		return nil, err
	}

	return db, nil
}