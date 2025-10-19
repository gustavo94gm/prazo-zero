import { SessionData, SessionConfig, UserSession } from './types';
import { deleteCookie } from './cookie-utils';

type SessionEvent = 'onSessionChanged';
type SessionCallback = (session: UserSession | null) => void;

export class SessionManager {
  private config: SessionConfig;
  private eventListeners: Map<SessionEvent, Set<SessionCallback>> = new Map();
  private readonly storageKey = 'session_data';

  constructor(config: SessionConfig) {
    this.config = config;
  }

  public setSession(sessionData: SessionData): void {
    if (typeof window === 'undefined') {
      console.warn('setSession called outside browser environment');
      return;
    }

    try {
      localStorage.setItem(this.storageKey, JSON.stringify(sessionData));

      window.dispatchEvent(
        new StorageEvent('storage', {
          key: this.storageKey,
          newValue: JSON.stringify(sessionData),
          url: window.location.href,
        })
      );

      this.notifySessionChanged();
    } catch (error) {
      console.error('Failed to store session data:', error);
      throw new Error('Failed to set session data');
    }
  }

  public clearSession(): void {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(this.storageKey);

      window.dispatchEvent(
        new StorageEvent('storage', {
          key: this.storageKey,
          newValue: null,
          url: window.location.href,
        })
      );
    }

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
    if (typeof window === 'undefined') {
      return null;
    }

    try {
      const data = localStorage.getItem(this.storageKey);
      if (!data) {
        return null;
      }

      const sessionData = JSON.parse(data) as SessionData;

      if (
        !sessionData.userId ||
        !sessionData.email ||
        !sessionData.role ||
        !sessionData.expiresAt ||
        !sessionData.issuedAt ||
        !sessionData.sessionId
      ) {
        console.error('Invalid session data structure');
        return null;
      }

      return sessionData;
    } catch (error) {
      console.error('Failed to parse session data:', error);
      return null;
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
        updatedAt: new Date(sessionData.issuedAt * 1000).toISOString(),
      },
      company: null,
      preferences: {},
      session: {
        token: sessionData.accessToken || '',
        refreshToken: '',
        expiresAt: new Date(sessionData.expiresAt * 1000),
        createdAt: new Date(sessionData.issuedAt * 1000),
        lastActivity: new Date(sessionData.issuedAt * 1000),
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

    const accessToken = sessionData.accessToken;

    const headers: Record<string, string> = {};

    if (accessToken) {
      headers['Authorization'] = `Bearer ${accessToken}`;
    }

    return headers;
  }
}
