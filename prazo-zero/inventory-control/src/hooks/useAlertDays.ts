import { useState, useEffect, useCallback } from 'react';

const ALERT_DAYS_KEY = 'alert-days-preference';
const DEFAULT_ALERT_DAYS = 14;

export function useAlertDays() {
  const [alertDays, setAlertDays] = useState(DEFAULT_ALERT_DAYS);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(ALERT_DAYS_KEY);
      if (saved) {
        const parsed = parseInt(saved, 10);
        if (!isNaN(parsed) && parsed > 0) {
          setAlertDays(parsed);
        }
      }
    } catch (error) {
      console.warn('Failed to load alert days preference:', error);
    }
  }, []);

  const saveAlertDays = useCallback((days: number) => {
    if (days <= 0) return;
    
    setAlertDays(days);
    
    try {
      localStorage.setItem(ALERT_DAYS_KEY, days.toString());
    } catch (error) {
      console.warn('Failed to save alert days preference:', error);
    }
  }, []);

  return {
    alertDays,
    saveAlertDays,
  };
}
