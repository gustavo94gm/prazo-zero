import { User } from '../core/types';

declare module '@prazo-zero/session' {
  export interface UserSession {
    user: User;
    company: any; // Esse any é temporário, deve ser tipado corretamente depois
    preferences: any;
    session: {
      token: string;
      refreshToken: string;
      expiresAt: Date;
      createdAt: Date;
      lastActivity: Date;
      ipAddress?: string;
      userAgent?: string;
    };
    permissions: string[];
  }

  export interface SessionManager {
    getSession(): Promise<UserSession | null>;
    on(
      event: 'onSessionChanged',
      callback: (session: UserSession | null) => void
    ): void;
    off(event: 'onSessionChanged'): void;
    getAuthHeaders(): Promise<Record<string, string>>;
    fetchSession(): Promise<UserSession | null>;
    clearSession(): Promise<void>;
  }

  export const sessionManager: SessionManager;
}
