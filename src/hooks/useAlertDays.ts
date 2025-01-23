'use client'

import { useState, useEffect } from 'react'

const ALERT_DAYS_KEY = 'alert-days-config'
const DEFAULT_ALERT_DAYS = 14

export function useAlertDays() {
  const [alertDays, setAlertDays] = useState(DEFAULT_ALERT_DAYS)

  useEffect(() => {
    const savedDays = localStorage.getItem(ALERT_DAYS_KEY)
    if (savedDays) {
      setAlertDays(Number(savedDays))
    }
  }, [])

  const saveAlertDays = (days: number) => {
    localStorage.setItem(ALERT_DAYS_KEY, days.toString())
    setAlertDays(days)
  }

  return {
    alertDays,
    saveAlertDays
  }
} 