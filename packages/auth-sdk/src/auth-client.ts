import { tokenStore } from './token-store';
import type { AuthResponse, MagicLinkInput, OTPInput, User } from './types';

export interface AuthClientOptions {
  baseURL: string;
  authServiceURL?: string;
  timeout?: number;
}

export class AuthClient {
  private baseURL: string;
  private authServiceURL: string;

  constructor(options: AuthClientOptions) {
    this.baseURL = options.baseURL;
    this.authServiceURL = options.authServiceURL || options.baseURL;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {},
    returnFullResponse = false
  ): Promise<T | Response> {
    const url = `${this.baseURL}${endpoint}`;
    const token = tokenStore.getToken();

    const config: RequestInit = {
      ...options,
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...(token &&
          !tokenStore.isTokenExpired() && {
            Authorization: `Bearer ${token}`,
          }),
        ...options.headers,
      },
    };

    try {
      const response = await fetch(url, config);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const error = new Error(
          errorData.message || `HTTP error! status: ${response.status}`
        );
        (error as any).status = response.status;
        (error as any).data = errorData;
        throw error;
      }

      if (returnFullResponse) {
        return response;
      }

      return await response.json();
    } catch (error) {
      throw error;
    }
  }

  async signOut(): Promise<void> {
    try {
      await this.request('/api/v1/auth/sign-out', {
        method: 'POST',
      });
    } catch (error) {
    } finally {
      tokenStore.removeToken();
    }
  }

  async signInWithProvider(provider: 'google'): Promise<void> {
    const { createAuthClient } = await import('better-auth/client');

    const betterAuthClient = createAuthClient({
      baseURL: this.authServiceURL,
      basePath: '/api/v1/auth',
    });

    await betterAuthClient.signIn.social({
      provider,
    });
  }

  async sendMagicLink(data: MagicLinkInput): Promise<AuthResponse> {
    try {
      const response = await this.request<any>(
        '/api/v1/auth/sign-in/magic-link',
        {
          method: 'POST',
          body: JSON.stringify({
            email: data.email,
            callbackURL: '/',
          }),
        }
      );

      if (response.status === true) {
        return {
          success: true,
        };
      }

      return {
        success: false,
        error: 'Erro ao enviar magic link',
      };
    } catch (error: any) {
      if (error.status && error.data) {
        return {
          success: false,
          error: error.data.message || 'Erro ao enviar magic link',
        };
      }

      return {
        success: false,
        error: error.message || 'Erro ao enviar magic link',
      };
    }
  }

  async verifyMagicLink(token: string): Promise<AuthResponse> {
    const response = (await this.request<AuthResponse>(
      '/api/v1/auth/magic-link/verify',
      {
        method: 'POST',
        body: JSON.stringify({ token }),
      }
    )) as AuthResponse;

    if (response.success && response.token) {
      tokenStore.setToken(response.token);
      if (response.refreshToken && tokenStore.setRefreshToken) {
        tokenStore.setRefreshToken(response.refreshToken);
      }
    }

    return response;
  }
  async sendOTP(data: { email: string }): Promise<AuthResponse> {
    try {
      const response = await this.request<any>(
        '/api/v1/auth/email-otp/send-verification-otp',
        {
          method: 'POST',
          body: JSON.stringify({
            email: data.email,
            type: 'sign-in',
          }),
        }
      );

      if (response.success === true) {
        return {
          success: true,
        };
      }

      return {
        success: false,
        error: 'Erro ao enviar código OTP',
      };
    } catch (error: any) {
      if (error.status && error.data) {
        return {
          success: false,
          error: error.data.message || 'Erro ao enviar código OTP',
        };
      }

      return {
        success: false,
        error: error.message || 'Erro ao enviar código OTP',
      };
    }
  }

  async verifyOTP(data: OTPInput): Promise<AuthResponse> {
    try {
      const response = await this.request<any>(
        '/api/v1/auth/sign-in/email-otp',
        {
          method: 'POST',
          body: JSON.stringify({
            email: data.email,
            otp: data.otp,
          }),
        }
      );

      if (response.token && response.user) {
        tokenStore.setToken(response.token);
        if (response.refreshToken && tokenStore.setRefreshToken) {
          tokenStore.setRefreshToken(response.refreshToken);
        }
        return {
          success: true,
          token: response.token,
          user: response.user,
        };
      }

      return {
        success: false,
        error: 'Resposta inválida do servidor',
      };
    } catch (error: any) {
      if (error.status === 400 && error.data) {
        return {
          success: false,
          error: error.data.message || 'Código OTP inválido',
        };
      }

      return {
        success: false,
        error: error.message || 'Erro ao verificar código OTP',
      };
    }
  }

  async getMe(): Promise<User | null> {
    try {
      const response = await this.request<
        { user: User } | { session: { user: User } }
      >('/api/v1/auth/session');

      const user =
        (response as any).user || (response as any).session?.user || null;
      return user;
    } catch (error) {
      return null;
    }
  }

  async refreshToken(): Promise<boolean> {
    try {
      const refreshToken = tokenStore.getRefreshToken?.();
      if (!refreshToken) return false;

      const response = await this.request<any>('/api/v1/auth/refresh', {
        method: 'POST',
        body: JSON.stringify({ refreshToken }),
      });

      if (response.tokens?.accessToken) {
        tokenStore.setToken(response.tokens.accessToken);
        if (response.tokens.refreshToken && tokenStore.setRefreshToken) {
          tokenStore.setRefreshToken(response.tokens.refreshToken);
        }
        return true;
      }

      return false;
    } catch (error) {
      return false;
    }
  }

  async getAuthHeaders(): Promise<Record<string, string>> {
    try {
      const token = tokenStore.getToken();

      if (token && !tokenStore.isTokenExpired()) {
        return {
          Authorization: `Bearer ${token}`,
        };
      }

      return {};
    } catch (error) {
      return {};
    }
  }

  isAuthenticated(): boolean {
    const token = tokenStore.getToken();
    return !!token && !tokenStore.isTokenExpired();
  }

  getToken(): string | null {
    return tokenStore.getToken();
  }
}

export const createAuthClient = (options: AuthClientOptions) =>
  new AuthClient(options);
