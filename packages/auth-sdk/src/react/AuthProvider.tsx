import { createContext, useState, useEffect, ReactNode, useMemo } from 'react';
import { sessionManager, UserSession } from '@prazo-zero/session';
import { AuthClient } from '../core/auth-client';
import { User } from '../core/types';

export interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  authClient: AuthClient;
  signOut: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export interface AuthProviderProps {
  children: ReactNode;
  authClient: AuthClient;
}

export function AuthProvider({ children, authClient }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const session = await sessionManager.getSession();
        setUser(session?.user ?? null);
      } catch (error) {
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    initializeAuth();

    const handleSessionChange = (session: UserSession | null) => {
      setUser(session?.user ?? null);
    };

    sessionManager.on('onSessionChanged', handleSessionChange);

    return () => {
      sessionManager.off('onSessionChanged');
    };
  }, []);

  const signOut = async () => {
    await authClient.signOut();
  };

  const value = useMemo(
    () => ({
      user,
      isLoading,
      isAuthenticated: !!user,
      authClient,
      signOut,
    }),
    [user, isLoading, authClient]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
