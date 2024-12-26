import { useState, useCallback } from 'react'

interface TablePreferences {
  pageSize: number
  columnVisibility: Record<string, boolean>
}

const DEFAULT_PREFERENCES: TablePreferences = {
  pageSize: 10,
  columnVisibility: {},
}

export function useTablePreferences(tableId: string) {
  const [preferences, setPreferences] = useState<TablePreferences>(() => {
    // Carrega as preferências iniciais do localStorage
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem(`table-preferences-${tableId}`)
      if (stored) {
        return JSON.parse(stored)
      }
    }
    return DEFAULT_PREFERENCES
  })

  // Memoiza a função savePreferences
  const savePreferences = useCallback((newPreferences: Partial<TablePreferences>) => {
    setPreferences(prev => {
      const updated = {
        ...prev,
        ...newPreferences,
      }
      localStorage.setItem(`table-preferences-${tableId}`, JSON.stringify(updated))
      return updated
    })
  }, [tableId])

  return {
    preferences,
    savePreferences,
  }
} 