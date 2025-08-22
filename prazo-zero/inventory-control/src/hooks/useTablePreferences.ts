import { useState, useEffect, useCallback } from 'react';

interface TablePreferences {
  pageSize: number;
  columnVisibility: Record<string, boolean>;
}

const DEFAULT_PREFERENCES: TablePreferences = {
  pageSize: 10,
  columnVisibility: {},
};

export function useTablePreferences(tableKey: string) {
  const [preferences, setPreferences] = useState<TablePreferences>(DEFAULT_PREFERENCES);
  const [isLoaded, setIsLoaded] = useState(false);

  const storageKey = `table-preferences-${tableKey}`;

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        setPreferences({ ...DEFAULT_PREFERENCES, ...parsed });
      }
    } catch (error) {
      console.warn('Failed to load table preferences:', error);
    } finally {
      setIsLoaded(true);
    }
  }, [storageKey]);

  const savePreferences = useCallback((newPreferences: Partial<TablePreferences>) => {
    if (!isLoaded) return;
    
    const updated = { ...preferences, ...newPreferences };
    setPreferences(updated);
    
    try {
      localStorage.setItem(storageKey, JSON.stringify(updated));
    } catch (error) {
      console.warn('Failed to save table preferences:', error);
    }
  }, [preferences, storageKey, isLoaded]);

  return {
    preferences,
    savePreferences,
    isLoaded,
  };
}
