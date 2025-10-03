import { useEffect } from 'react';
import { OAUTH_STORAGE_KEY, SIDEBAR_URL } from '@/core/config/constants';

export function useOAuthRedirect() {
  useEffect(() => {
    const checkOAuthRedirect = () => {
      const oauthPending = localStorage.getItem(OAUTH_STORAGE_KEY);

      if (oauthPending) {
        localStorage.removeItem(OAUTH_STORAGE_KEY);
        window.location.href = SIDEBAR_URL;
      }
    };

    checkOAuthRedirect();
  }, []);
}
