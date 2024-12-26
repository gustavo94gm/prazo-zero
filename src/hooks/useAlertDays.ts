import { useState, useCallback } from 'react'

export function useAlertDays() {
  const [alertDays, setAlertDays] = useState(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('product-alert-days')
      return stored ? parseInt(stored) : 14
    }
    return 14
  })

  const saveAlertDays = useCallback((days: number) => {
    setAlertDays(days)
    localStorage.setItem('product-alert-days', days.toString())
  }, [])

  return {
    alertDays,
    saveAlertDays,
  }
} 