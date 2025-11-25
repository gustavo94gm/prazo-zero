import { useEffect, useState } from 'react';

const ACTIVE_COMPANY_KEY = 'prazo-zero:active-company-id';

export function useActiveCompany() {
  const [activeCompanyId, setActiveCompanyIdState] = useState<string | null>(
    () => {
      try {
        return localStorage.getItem(ACTIVE_COMPANY_KEY);
      } catch {
        return null;
      }
    }
  );

  const setActiveCompanyId = (companyId: string | null) => {
    setActiveCompanyIdState(companyId);
    try {
      if (companyId) {
        localStorage.setItem(ACTIVE_COMPANY_KEY, companyId);
      } else {
        localStorage.removeItem(ACTIVE_COMPANY_KEY);
      }
    } catch (error) {
      console.error('Failed to save active company to localStorage:', error);
    }
  };

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === ACTIVE_COMPANY_KEY) {
        try {
          setActiveCompanyIdState(e.newValue);
        } catch {
          setActiveCompanyIdState(null);
        }
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  return { activeCompanyId, setActiveCompanyId };
}
