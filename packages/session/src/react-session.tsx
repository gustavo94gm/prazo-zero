import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from 'react';
import { sessionManager } from './session-manager';
import { UserSession, UserPreferences } from './types';

interface SessionContextType {
  session: UserSession | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (method: 'magic-link' | 'otp' | 'google') => Promise<void>;
  logout: () => Promise<void>;
  updatePreferences: (prefs: Partial<UserPreferences>) => Promise<void>;
  refreshSession: () => Promise<void>;
}

const SessionContext = createContext<SessionContextType | undefined>(undefined);

export const useSession = (): SessionContextType => {
  const context = useContext(SessionContext);
  if (!context) {
    throw new Error('useSession must be used within a SessionProvider');
  }
  return context;
};

export const SessionProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [session, setSession] = useState<UserSession | null>(
    sessionManager.getSession()
  );
  const [isLoading, setIsLoading] = useState(true);

  const refreshSession = useCallback(async () => {
    setIsLoading(true);
    try {
      const newSession = await sessionManager.fetchSession();
      setSession(newSession);
    } catch (error) {
      sessionManager.clearSession();
      setSession(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSession();
  }, [refreshSession]);

  const login = useCallback(
    async (method: 'magic-link' | 'otp' | 'google') => {
      console.log(`Logging in with ${method}`);
      await refreshSession();
    },
    [refreshSession]
  );

  const logout = useCallback(async () => {
    sessionManager.clearSession();
    setSession(null);
  }, []);

  const updatePreferences = useCallback(
    async (prefs: Partial<UserPreferences>) => {
      try {
        const updatedPrefs = await sessionManager.updatePreferences(prefs);
        if (session) {
          setSession({ ...session, preferences: updatedPrefs });
        }
      } catch (error) {
        console.error('Failed to update preferences', error);
      }
    },
    [session]
  );

  const value: SessionContextType = {
    session,
    isLoading,
    isAuthenticated: sessionManager.isAuthenticated(),
    login,
    logout,
    updatePreferences,
    refreshSession,
  };

  return (
    <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
  );
};
