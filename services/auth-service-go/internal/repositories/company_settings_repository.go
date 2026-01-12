package repositories

import (
	"context"
	"encoding/json"
	"strconv"

	"gorm.io/gorm"
)

type GormCompanySettingsRepository struct {
    db *gorm.DB
}

func NewGormCompanySettingsRepository(db *gorm.DB) *GormCompanySettingsRepository {
    return &GormCompanySettingsRepository{db: db}
}

func (r *GormCompanySettingsRepository) GetUserCompanySettings(ctx context.Context, userID string) (string, int, error) {
    extractNotificationDays := func(raw []byte) (int, bool) {
        if len(raw) == 0 {
            return 0, false
        }
        var settings map[string]interface{}
        if e := json.Unmarshal(raw, &settings); e != nil {
            return 0, false
        }
        v, ok := settings["notification_days_before_expiry"]
        if !ok {
            return 0, false
        }
        switch t := v.(type) {
        case float64:
            return int(t), true
        case int:
            return t, true
        case string:
            if parsed, err := strconv.Atoi(t); err == nil {
                return parsed, true
            }
        }
        return 0, false
    }

    var memberRow struct {
        ID       string
        Settings []byte
    }
    err := r.db.WithContext(ctx).Raw(`
        SELECT c.id::text AS id, c.settings
        FROM tenants.companies c
        INNER JOIN tenants.company_members m ON m.company_id = c.id
        WHERE m.user_id = ?
        LIMIT 1
    `, userID).Scan(&memberRow).Error
    if err != nil {
        return "", 7, err
    }

    var ownerRow struct {
        ID       string
        Settings []byte
    }
    err = r.db.WithContext(ctx).Raw(`
        SELECT c.id::text AS id, c.settings
        FROM tenants.companies c
        WHERE c.owner_id = ?
        LIMIT 1
    `, userID).Scan(&ownerRow).Error
    if err != nil {
        return "", 7, err
    }

    memberDays, memberHas := extractNotificationDays(memberRow.Settings)
    ownerDays, ownerHas := extractNotificationDays(ownerRow.Settings)

    if memberRow.ID != "" && memberHas {
        return memberRow.ID, memberDays, nil
    }
    if ownerRow.ID != "" && ownerHas {
        return ownerRow.ID, ownerDays, nil
    }
    if memberRow.ID != "" {
        return memberRow.ID, 7, nil
    }
    if ownerRow.ID != "" {
        return ownerRow.ID, 7, nil
    }
    return "", 7, nil
}
