package database

import (
	"fmt"
	"time"

	"api-external/internal/config"

	"go.uber.org/zap"
	"gorm.io/driver/postgres"
	"gorm.io/gorm"
)

func NewClient(cfg *config.Config, logger *zap.Logger) (*gorm.DB, error) {
    if cfg.DBSource == "" {
        return nil, fmt.Errorf("DB_SOURCE is required")
    }
    db, err := gorm.Open(postgres.Open(cfg.DBSource), &gorm.Config{
        PrepareStmt:            true,
        SkipDefaultTransaction: true,
    })
    if err != nil {
        return nil, err
    }

    sqlDB, err := db.DB()
    if err != nil {
        return nil, err
    }
    sqlDB.SetMaxIdleConns(10)
    sqlDB.SetMaxOpenConns(50)
    sqlDB.SetConnMaxLifetime(time.Hour)
    sqlDB.SetConnMaxIdleTime(30 * time.Minute)

    logger.Info("awise db pool configured",
        zap.Int("max_idle_conns", 10),
        zap.Int("max_open_conns", 50),
        zap.Duration("conn_max_lifetime", time.Hour),
        zap.Duration("conn_max_idle_time", 30*time.Minute),
    )
    return db, nil
}
