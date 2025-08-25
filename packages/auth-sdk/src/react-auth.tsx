import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from 'react';
import { AuthClient } from './auth-client';
import { User } from './types';
import { tokenStore } from './token-store';

export interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  signOut: AuthClient['signOut'];
  signInWithProvider: AuthClient['signInWithProvider'];
  sendMagicLink: AuthClient['sendMagicLink'];
  verifyMagicLink: AuthClient['verifyMagicLink'];
  sendOTP: AuthClient['sendOTP'];
  verifyOTP: AuthClient['verifyOTP'];
  refreshToken: AuthClient['refreshToken'];
  getAuthHeaders: AuthClient['getAuthHeaders'];
}

const AuthContext = createContext<AuthContextValue | null>(null);

export interface AuthProviderProps {
  children: ReactNode;
  authClient: AuthClient;
}

export function AuthProvider({ children, authClient }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const isAuthenticated = !!user;

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const userData = await authClient.getMe();
        setUser(userData);
      } catch (error) {
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    initializeAuth();
  }, [authClient]);

  useEffect(() => {
    if (!isAuthenticated) return;

    let timeoutId: ReturnType<typeof setTimeout>;

    const scheduleTokenRefresh = () => {
      const token = tokenStore.getToken();
      if (!token) return;

      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        const exp = payload.exp * 1000;
        const now = Date.now();

        const refreshBuffer = Math.min(5 * 60 * 1000, (exp - now) * 0.1);
        const refreshTime = exp - now - refreshBuffer;

        if (refreshTime > 0) {
          timeoutId = setTimeout(async () => {
            const success = await authClient.refreshToken();
            if (success) {
              scheduleTokenRefresh();
            } else {
              setUser(null);
              tokenStore.removeToken();
            }
          }, refreshTime);
        }
      } catch (error) {
        setUser(null);
        tokenStore.removeToken();
      }
    };

    const token = tokenStore.getToken();
    if (token && !tokenStore.isTokenExpired()) {
      scheduleTokenRefresh();
    }

    return () => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    };
  }, [authClient, isAuthenticated]);

  const enhancedSignOut = async () => {
    await authClient.signOut();
    setUser(null);
  };

  const enhancedVerifyMagicLink = async (
    ...args: Parameters<AuthClient['verifyMagicLink']>
  ) => {
    const result = await authClient.verifyMagicLink(...args);
    if (result.success && result.user) {
      setUser(result.user);
    }
    return result;
  };

  const enhancedVerifyOTP = async (
    ...args: Parameters<AuthClient['verifyOTP']>
  ) => {
    const result = await authClient.verifyOTP(...args);
    if (result.success && result.user) {
      setUser(result.user);
    }
    return result;
  };

  const value: AuthContextValue = {
    user,
    isLoading,
    isAuthenticated,
    signOut: enhancedSignOut,
    signInWithProvider: authClient.signInWithProvider.bind(authClient),
    sendMagicLink: authClient.sendMagicLink.bind(authClient),
    verifyMagicLink: enhancedVerifyMagicLink,
    sendOTP: authClient.sendOTP.bind(authClient),
    verifyOTP: enhancedVerifyOTP,
    refreshToken: authClient.refreshToken.bind(authClient),
    getAuthHeaders: authClient.getAuthHeaders.bind(authClient),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth deve ser usado dentro de um AuthProvider');
  }
  return context;
}

export function useUser(): User | null {
  const { user } = useAuth();
  return user;
}

export function useIsAuthenticated(): boolean {
  const { isAuthenticated } = useAuth();
  return isAuthenticated;
}

export function useAuthLoading(): boolean {
  const { isLoading } = useAuth();
  return isLoading;
}
