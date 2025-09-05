import { sessionStore } from './session-store';
import sessionClient from './session-client';
import { UserSession, UserPreferences } from './types';
import { isValidSession } from './utils/validation';

export class SessionManager {
  private session: UserSession | null = null;

  constructor() {
    this.session = sessionStore.get();
  }

  getSession(): UserSession | null {
    return this.session;
  }

  setSession(session: UserSession): void {
    this.session = session;
    sessionStore.set(session);
  }

  clearSession(): void {
    this.session = null;
    sessionStore.clear();
  }

  isAuthenticated(): boolean {
    return isValidSession(this.session);
  }

  isTokenValid(): boolean {
    if (!this.session) {
      return false;
    }
    const { expiresAt } = this.session.session;
    return new Date().getTime() < new Date(expiresAt).getTime();
  }

  async refreshToken(): Promise<boolean> {
    if (!this.session?.session.refreshToken) {
      this.clearSession();
      return false;
    }

    try {
      const { data } = await sessionClient.post('/refresh', {
        refreshToken: this.session.session.refreshToken,
      });

      const newSession: UserSession = {
        ...this.session,
        session: {
          ...this.session.session,
          token: data.accessToken,
          refreshToken: data.refreshToken,
          expiresAt: new Date(Date.now() + data.expiresIn * 1000),
          lastActivity: new Date(),
        },
      };

      this.setSession(newSession);
      return true;
    } catch (error) {
      this.clearSession();
      return false;
    }
  }

  async updateActivity(): Promise<void> {
    if (!this.isAuthenticated()) {
      return;
    }
    try {
      await sessionClient.post('/activity');
      if (this.session) {
        const newSession = {
          ...this.session,
          session: {
            ...this.session.session,
            lastActivity: new Date(),
          },
        };
        this.setSession(newSession);
      }
    } catch (error) {
      console.error('Failed to update activity', error);
    }
  }

  async fetchSession(): Promise<UserSession> {
    const { data } = await sessionClient.get<UserSession>('/me');
    this.setSession(data);
    return data;
  }

  async updatePreferences(
    prefs: Partial<UserPreferences>
  ): Promise<UserPreferences> {
    const { data } = await sessionClient.put<UserPreferences>(
      '/preferences',
      prefs
    );
    if (this.session) {
      const newSession = {
        ...this.session,
        preferences: data,
      };
      this.setSession(newSession);
    }
    return data;
  }
}

export const sessionManager = new SessionManager();
