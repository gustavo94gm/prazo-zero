import { SessionData, SessionConfig, UserSession } from './types';
import { deleteCookie, getBrowserCookie } from './cookie-utils';

type SessionEvent = 'onSessionChanged';
type SessionCallback = (session: UserSession | null) => void;

export class SessionManager {
  private config: SessionConfig;
  private eventListeners: Map<SessionEvent, Set<SessionCallback>> = new Map();

  constructor(config: SessionConfig) {
    this.config = config;
  }

  /**
   * Lê os dados da sessão do cookie HTTPOnly.
   * O cookie é definido pelo backend com base64(JSON).
   */
  private readSessionFromCookie(): SessionData | null {
    if (typeof window === 'undefined') {
      return null;
    }

    try {
      const cookieValue = getBrowserCookie('session_data');
      if (!cookieValue) {
        return null;
      }

      const jsonString = atob(cookieValue);
      const sessionData = JSON.parse(jsonString) as SessionData;

      if (
        !sessionData.userId ||
        !sessionData.email ||
        !sessionData.role ||
        !sessionData.expiresAt ||
        !sessionData.issuedAt ||
        !sessionData.sessionId
      ) {
        console.error('Invalid session data structure in cookie');
        return null;
      }

      return sessionData;
    } catch (error) {
      console.error('Failed to read session data from cookie:', error);
      return null;
    }
  }

  public clearSession(): void {
    const options = { ...this.config.cookieOptions, httpOnly: false };
    deleteCookie('session_data', options);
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
    return this.readSessionFromCookie();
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

  public getCompanyId(): string | null {
    const sessionData = this.getSessionData();
    return sessionData?.companyId || null;
  }

  public getNotificationDaysBeforeExpiry(): number {
    const sessionData = this.getSessionData();
    return sessionData?.notificationDaysBeforeExpiry ?? 7;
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
      company: sessionData.companyId ? { id: sessionData.companyId } : null,
      preferences: {},
      session: {
        token: '',
        refreshToken: '',
        expiresAt: new Date(sessionData.expiresAt * 1000),
        createdAt: new Date(sessionData.issuedAt * 1000),
        lastActivity: new Date(sessionData.issuedAt * 1000),
      },
      permissions: [],
      companySettings: {
        notificationDaysBeforeExpiry: sessionData.notificationDaysBeforeExpiry,
      },
    };

    return userSession;
  }

  public async getAuthHeaders(): Promise<Record<string, string>> {
    return {};
  }
}
