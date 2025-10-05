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
      let maxRetries = 3;
      let retryCount = 0;
      let session: UserSession | null = null;
      let lastError: Error | null = null;

      while (retryCount <= maxRetries) {
        try {
          console.log(
            `Attempting to initialize session (attempt ${retryCount + 1}/${maxRetries + 1})`
          );
          session = sessionManager.getSession();
          console.log(
            'Session initialization successful:',
            session ? 'User found' : 'No user'
          );
          break;
        } catch (error) {
          lastError = error instanceof Error ? error : new Error(String(error));
          console.error(
            `Session initialization attempt ${retryCount + 1} failed:`,
            error
          );

          retryCount++;
          if (retryCount <= maxRetries) {
            const delay = Math.pow(2, retryCount) * 100; // 20ms, 400ms, 800ms
            console.log(`Retrying in ${delay}ms...`);
            await new Promise(resolve => setTimeout(resolve, delay));
          }
        }
      }

      if (session) {
        setUser(session.user);
      } else {
        setUser(null);
        if (lastError) {
          console.error(
            'Session initialization failed after all retries:',
            lastError
          );
        }
      }

      setIsLoading(false);
    };

    initializeAuth();

    const handleSessionChange = (session: UserSession | null) => {
      console.log(
        'Session changed event received:',
        session ? 'User found' : 'No user'
      );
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
