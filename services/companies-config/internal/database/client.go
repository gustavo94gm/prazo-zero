package database

import (
	"time"

	"companies-config/internal/config"
	"companies-config/internal/domain"

	"go.uber.org/zap"
	"gorm.io/driver/postgres"
	"gorm.io/gorm"
)

func NewClient(cfg config.Config, logger *zap.Logger) (*gorm.DB, error) {
	db, err := gorm.Open(postgres.Open(cfg.DBSource), &gorm.Config{
		PrepareStmt:            true,
		SkipDefaultTransaction: true,
	})
	if err != nil {
		return nil, err
	}

	logger.Info("ensuring tenants schema exists")
	if err := db.Exec("CREATE SCHEMA IF NOT EXISTS tenants").Error; err != nil {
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

	logger.Info("database connection pool configured",
		zap.Int("max_idle_conns", 10),
		zap.Int("max_open_conns", 100),
		zap.Duration("conn_max_lifetime", time.Hour),
		zap.Duration("conn_max_idle_time", 10*time.Minute),
	)

	logger.Info("running database auto-migrations")
	err = db.AutoMigrate(&domain.Company{}, &domain.CompanyMember{}, &domain.CompanyInvite{})
	if err != nil {
		return nil, err
	}

	return db, nil
}
