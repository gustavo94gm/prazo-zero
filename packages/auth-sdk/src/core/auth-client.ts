import { sessionManager } from '@prazo-zero/session';
import { logger } from './logger';
import { AuthApiError, AuthNetworkError } from './errors';
import type { MagicLinkInput, OTPInput } from './types';

export interface AuthClientOptions {
  baseURL: string;
  authServiceURL?: string;
}

/**
 * AuthClient é um cliente de API para os endpoints de autenticação.
 * Ele não gerencia estado, apenas executa as requisições.
 * A gestão da sessão é delegada ao `sessionManager`.
 */
export class AuthClient {
  private readonly authServiceURL: string;

  constructor(options: AuthClientOptions) {
    this.authServiceURL = options.authServiceURL || options.baseURL;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.authServiceURL}${endpoint}`;
    logger.debug(`Requesting ${options.method || 'GET'} ${url}`);

    const authHeaders = await sessionManager.getAuthHeaders();

    const config: RequestInit = {
      ...options,
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...authHeaders,
        ...options.headers,
      },
    };

    try {
      const response = await fetch(url, config);
      logger.debug(`Response from ${url}: ${response.status}`);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new AuthApiError(
          errorData.message || `HTTP Error: ${response.status}`,
          response.status,
          errorData
        );
      }

      if (response.status === 204) {
        return undefined as T;
      }

      return await response.json();
    } catch (error) {
      if (error instanceof AuthApiError) {
        throw error;
      }
      logger.error('Network request failed:', error);
      throw new AuthNetworkError((error as Error).message);
    }
  }

  signOut(): void {
    const returnTo = window.location.origin;
    const url = `${this.authServiceURL}/api/v1/auth/logout?return_to=${encodeURIComponent(returnTo)}`;

    logger.debug(`Redirecting to logout: ${url}`);

    window.location.href = url;
  }

  async checkEmail(email: string): Promise<{ exists: boolean }> {
    return this.request<{ exists: boolean }>('/api/v1/auth/check-email', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  }

  signInWithProvider(provider: 'google'): void {
    window.location.href = `${this.authServiceURL}/api/v1/auth/${provider}/login`;
  }

  async sendMagicLink(data: MagicLinkInput): Promise<void> {
    await this.request('/api/v1/auth/magic-link', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async signUp(data: { email: string; name: string }): Promise<void> {
    await this.request('/api/v1/auth/magic-link', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async verifyMagicLink(token: string): Promise<void> {
    await this.request<{
      refresh_token: string;
      expires_in: number;
      message: string;
    }>(`/api/v1/auth/magic-link/callback?token=${token}`, {
      method: 'GET',
    });
  }

  async sendOTP(data: { email: string }): Promise<void> {
    await this.request('/api/v1/auth/otp/generate', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async verifyOTP(data: OTPInput): Promise<void> {
    await this.request<{
      refresh_token: string;
      expires_in: number;
      message: string;
    }>('/api/v1/auth/otp/verify', {
      method: 'POST',
      body: JSON.stringify(data),
    });

    logger.debug(
      'OTP verification successful, session set via HTTPOnly cookie'
    );
  }

  async refreshToken(refreshToken: string): Promise<void> {
    await this.request<{
      refresh_token: string;
      expires_in: number;
      message: string;
    }>('/api/v1/auth/refresh', {
      method: 'POST',
      body: JSON.stringify({ refresh_token: refreshToken }),
    });
  }
}

export const createAuthClient = (options: AuthClientOptions) =>
  new AuthClient(options);
