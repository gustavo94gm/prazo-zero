import { auth } from '../config/auth.js';
import { JWTService } from './jwt.service.js';

export interface User {
  id: string;
  email: string;
  name: string;
  emailVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Session {
  token: string;
  userId: string;
  expiresAt: Date;
}

export class SessionService {
  private jwtService: JWTService;

  constructor() {
    this.jwtService = new JWTService();
  }

  /**
   * Authenticate user with email and password using Better Auth
   */
  async authenticateUser(email: string, password: string): Promise<{ user: User; session: Session } | null> {
    try {
      // Use Better Auth's sign-in functionality
      const result = await auth.api.signInEmail({
        body: {
          email,
          password,
        },
      });

      if (!result.user) {
        return null;
      }

      return {
        user: {
          id: result.user.id,
          email: result.user.email,
          name: result.user.name,
          emailVerified: result.user.emailVerified,
          createdAt: result.user.createdAt,
          updatedAt: result.user.updatedAt,
        },
        session: {
          token: result.token || '',
          userId: result.user.id,
          expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
        },
      };
    } catch (error) {
      console.error('Authentication error:', error);
      return null;
    }
  }

  /**
   * Get user session by session token
   */
  async getSession(sessionToken: string): Promise<{ user: User; session: Session } | null> {
    try {
      const result = await auth.api.getSession({
        headers: new Headers({
          'cookie': `better-auth.session_token=${sessionToken}`,
        }),
      });

      if (!result || !result.user) {
        return null;
      }

      return {
        user: {
          id: result.user.id,
          email: result.user.email,
          name: result.user.name,
          emailVerified: result.user.emailVerified,
          createdAt: result.user.createdAt,
          updatedAt: result.user.updatedAt,
        },
        session: {
          token: sessionToken,
          userId: result.user.id,
          expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
        },
      };
    } catch (error) {
      console.error('Session validation error:', error);
      return null;
    }
  }

  /**
   * Generate JWT tokens for a user
   */
  async generateJWTTokens(userId: string, email: string, name?: string) {
    return this.jwtService.generateTokenPair(userId, email, name || '');
  }

  /**
   * Refresh JWT tokens
   */
  async refreshJWTTokens(refreshToken: string) {
    return this.jwtService.refreshTokenPair(refreshToken);
  }

  /**
   * Invalidate JWT refresh token (logout)
   */
  async invalidateJWTTokens(userId: string) {
    return this.jwtService.invalidateRefreshToken(userId);
  }

  /**
   * Validate JWT token
   */
  async validateJWTToken(token: string) {
    return this.jwtService.validateToken(token);
  }

  /**
   * Sign out user from Better Auth session
   */
  async signOut(sessionToken: string): Promise<boolean> {
    try {
      await auth.api.signOut({
        headers: new Headers({
          'cookie': `better-auth.session_token=${sessionToken}`,
        }),
      });
      return true;
    } catch (error) {
      console.error('Sign out error:', error);
      return false;
    }
  }

  /**
   * Create new user account
   */
  async createUser(email: string, password: string, name: string): Promise<{ user: User; session: Session } | null> {
    try {
      const result = await auth.api.signUpEmail({
        body: {
          email,
          password,
          name,
        },
      });

      if (!result.user) {
        return null;
      }

      return {
        user: {
          id: result.user.id,
          email: result.user.email,
          name: result.user.name,
          emailVerified: result.user.emailVerified,
          createdAt: result.user.createdAt,
          updatedAt: result.user.updatedAt,
        },
        session: {
          token: result.token || '',
          userId: result.user.id,
          expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
        },
      };
    } catch (error) {
      console.error('User creation error:', error);
      return null;
    }
  }
}
