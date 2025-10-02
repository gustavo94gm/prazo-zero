import type { ReactNode } from 'react';
import { AuthProvider as AuthSDKProvider } from '@prazo-zero/auth-sdk';
import { authClient } from '../../lib/auth-client';

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  return <AuthSDKProvider authClient={authClient}>{children}</AuthSDKProvider>;
}
