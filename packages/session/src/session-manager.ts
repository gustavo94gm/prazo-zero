import { SessionData, SessionConfig, UserSession } from './types';
import {
  setBrowserCookie,
  getBrowserCookie,
  deleteCookie,
} from './cookie-utils';

type SessionEvent = 'onSessionChanged';
type SessionCallback = (session: UserSession | null) => void;

export class SessionManager {
  private config: SessionConfig;
  private eventListeners: Map<SessionEvent, Set<SessionCallback>> = new Map();

  constructor(config: SessionConfig) {
    this.config = config;
  }

  public getSessionCookie(): string | undefined {
    if (typeof document !== 'undefined') {
      return getBrowserCookie(this.config.cookieName);
    }

    return undefined;
  }

  public setSession(sessionData: SessionData): void {
    try {
      const serializedData = this.serializeSessionData(sessionData);
      setBrowserCookie(
        this.config.cookieName,
        serializedData,
        this.config.cookieOptions
      );

      this.notifySessionChanged();
    } catch (error) {
      console.error('Failed to set session:', error);
      throw new Error('Failed to set session data');
    }
  }

  public clearSession(): void {
    deleteCookie(this.config.cookieName, this.config.cookieOptions);

    this.notifySessionChanged();
  }

  public isSessionValid(): boolean {
    try {
      const sessionData = this.getSessionData();
      if (!sessionData) {
        return false;
      }

      const now = Math.floor(Date.now() / 1000);
      return sessionData.expiresAt > now;
    } catch (error) {
      return false;
    }
  }

  public getSessionData(): SessionData | null {
    try {
      const sessionCookie = this.getSessionCookie();
      if (!sessionCookie) {
        return null;
      }

      return this.deserializeSessionData(sessionCookie);
    } catch (error) {
      console.error('Failed to get session data:', error);
      return null;
    }
  }

  private serializeSessionData(data: SessionData): string {
    try {
      const jsonData = JSON.stringify(data);
      return btoa(jsonData);
    } catch (error) {
      throw new Error('Failed to serialize session data');
    }
  }

  private deserializeSessionData(serializedData: string): SessionData {
    try {
      const jsonData = atob(serializedData);
      const data = JSON.parse(jsonData);

      if (
        !data.userId ||
        !data.email ||
        !data.role ||
        !data.expiresAt ||
        !data.issuedAt ||
        !data.sessionId
      ) {
        throw new Error('Invalid session data structure');
      }

      return data as SessionData;
    } catch (error) {
      throw new Error('Failed to deserialize session data');
    }
  }

  public getUserId(): string | null {
    const sessionData = this.getSessionData();
    return sessionData?.userId || null;
  }

  public getUserEmail(): string | null {
    const sessionData = this.getSessionData();
    return sessionData?.email || null;
  }

  public getUserRole(): string | null {
    const sessionData = this.getSessionData();
    return sessionData?.role || null;
  }

  public getUserFullName(): string | null {
    const sessionData = this.getSessionData();
    if (!sessionData) {
      return null;
    }

    const { firstName, lastName } = sessionData;
    if (firstName && lastName) {
      return `${firstName} ${lastName}`;
    }

    if (firstName) {
      return firstName;
    }

    if (lastName) {
      return lastName;
    }

    return null;
  }

  public getSessionId(): string | null {
    const sessionData = this.getSessionData();
    return sessionData?.sessionId || null;
  }

  public hasRole(role: string): boolean {
    const userRole = this.getUserRole();
    return userRole === role;
  }

  public hasAnyRole(roles: string[]): boolean {
    const userRole = this.getUserRole();
    return userRole ? roles.includes(userRole) : false;
  }

  public on(event: SessionEvent, callback: SessionCallback): void {
    if (!this.eventListeners.has(event)) {
      this.eventListeners.set(event, new Set());
    }
    this.eventListeners.get(event)!.add(callback);
  }

  public off(event: SessionEvent, callback?: SessionCallback): void {
    if (this.eventListeners.has(event)) {
      if (callback) {
        // Remover apenas o callback específico
        const callbacks = this.eventListeners.get(event)!;
        callbacks.delete(callback);

        // Se não houver mais callbacks, remover o evento
        if (callbacks.size === 0) {
          this.eventListeners.delete(event);
        }
      } else {
        // Remover todos os callbacks para o evento
        this.eventListeners.delete(event);
      }
    }
  }

  private notifySessionChanged(): void {
    const listeners = this.eventListeners.get('onSessionChanged');
    if (listeners) {
      const session = this.getSession();
      listeners.forEach((callback) => {
        try {
          callback(session);
        } catch (error) {
          console.error('Error in session change callback:', error);
        }
      });
    }
  }

  public getSession(): UserSession | null {
    const sessionData = this.getSessionData();
    if (!sessionData) {
      return null;
    }

    const userSession: UserSession = {
      user: {
        id: sessionData.userId,
        email: sessionData.email,
        name: this.getUserFullName() || sessionData.userId,
        emailVerified: true,
        createdAt: new Date(sessionData.issuedAt * 1000).toISOString(),
        updatedAt: new Date(sessionData.issuedAt * 100).toISOString(),
      },
      company: null,
      preferences: {},
      session: {
        token: '',
        refreshToken: '',
        expiresAt: new Date(sessionData.expiresAt * 1000),
        createdAt: new Date(sessionData.issuedAt * 100),
        lastActivity: new Date(sessionData.issuedAt * 100),
      },
      permissions: [],
    };

    return userSession;
  }

  public async fetchSession(): Promise<UserSession | null> {
    // This method would typically make an API call to refresh session data from the server
    // For now, we'll return the local session data converted to UserSession format
    // In a production environment, this should include proper error handling and network requests
    return this.getSession();
  }

  public async getAuthHeaders(): Promise<Record<string, string>> {
    const sessionData = this.getSessionData();
    if (!sessionData) {
      return {};
    }

    // Attempt to get the access token from a separate cookie or storage
    // The access_token is typically stored separately from session data for security reasons
    const accessToken = this.getAccessToken();

    const headers: Record<string, string> = {};

    if (accessToken) {
      headers['Authorization'] = `Bearer ${accessToken}`;
    }

    return headers;
  }

  /**
   * Get access token from storage
   * In a real implementation, the access token might be stored in a separate secure cookie
   * or in memory, depending on security requirements
   */
  private getAccessToken(): string | null {
    // Try to get access token from a separate cookie
    if (typeof document !== 'undefined') {
      const tokenCookie = getBrowserCookie('access_token');
      if (tokenCookie) {
        return tokenCookie;
      }
    }

    // If not found in cookie, return null
    return null;
  }
}
