import { SessionManager } from './session-manager';
import {
  SessionData,
  SessionConfig,
  CookieOptions,
  UserSession,
} from './types';
import {
  getBrowserCookie,
  setBrowserCookie,
  deleteCookie,
} from './cookie-utils';

const DEFAULT_CONFIG: SessionConfig = {
  cookieName: 'auth-session',
  cookieOptions: {
    path: '/',
    secure: true,
    httpOnly: true,
    sameSite: 'lax',
    maxAge: 24 * 60 * 60,
  },
};

const defaultSessionManager = new SessionManager(DEFAULT_CONFIG);

export type { SessionData, SessionConfig, CookieOptions, UserSession };

export function setSession(sessionData: SessionData): void {
  defaultSessionManager.setSession(sessionData);
}

export async function clearSession(): Promise<void> {
  defaultSessionManager.clearSession();
}

export function isSessionValid(): boolean {
  return defaultSessionManager.isSessionValid();
}

export function getSessionData(): SessionData | null {
  return defaultSessionManager.getSessionData();
}

export function getUserId(): string | null {
  return defaultSessionManager.getUserId();
}

export function getUserEmail(): string | null {
  return defaultSessionManager.getUserEmail();
}

export function getUserRole(): string | null {
  return defaultSessionManager.getUserRole();
}

export function getUserFullName(): string | null {
  return defaultSessionManager.getUserFullName();
}

export function getSessionId(): string | null {
  return defaultSessionManager.getSessionId();
}

export function getAccessToken(): string | null {
  const sessionData = defaultSessionManager.getSessionData();
  return sessionData?.accessToken || null;
}

export function hasRole(role: string): boolean {
  return defaultSessionManager.hasRole(role);
}

export function hasAnyRole(roles: string[]): boolean {
  return defaultSessionManager.hasAnyRole(roles);
}

export { getBrowserCookie, setBrowserCookie, deleteCookie };

export { SessionManager };

export { defaultSessionManager as sessionManager };

export { DEFAULT_CONFIG };

export async function getAuthHeaders(): Promise<Record<string, string>> {
  return defaultSessionManager.getAuthHeaders();
}
