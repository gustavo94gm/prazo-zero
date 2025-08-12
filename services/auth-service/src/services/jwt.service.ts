import { sign, verify, JwtPayload } from 'jsonwebtoken';
import { getRedisClient } from '../config/redis.js';

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

export interface JWTPayload extends JwtPayload {
  sub: string;
  email: string;
  name?: string;
  type: 'access' | 'refresh';
}

export class JWTService {
  private readonly secret: string;
  private readonly issuer = 'prazo-zero-auth';
  private readonly audience = 'prazo-zero-app';
  
  // Token expiration times
  private readonly accessTokenExpiry = '15m';
  private readonly refreshTokenExpiry = '7d';
  
  constructor() {
    this.secret = process.env.JWT_SECRET || process.env.BETTER_AUTH_SECRET!;
    if (!this.secret) {
      throw new Error('JWT_SECRET or BETTER_AUTH_SECRET is required');
    }
  }

  /**
   * Generate JWT token pair (access + refresh tokens)
   */
  async generateTokenPair(userId: string, email: string, name: string, storeRefreshToken = true): Promise<TokenPair> {
    const payload: Omit<JWTPayload, 'type' | 'exp'> = {
      sub: userId,
      email,
      name,
      iat: Math.floor(Date.now() / 1000),
    };

    // Generate access token (short-lived)
    const accessToken = sign(
      { ...payload, type: 'access' },
      this.secret,
      {
        expiresIn: this.accessTokenExpiry,
        issuer: this.issuer,
        audience: this.audience,
        keyid: 'prazo-zero-jwt-key', // For Kong validation
      }
    );

    // Generate refresh token (long-lived)
    const refreshToken = sign(
      { ...payload, type: 'refresh' },
      this.secret,
      {
        expiresIn: this.refreshTokenExpiry,
        issuer: this.issuer,
        audience: this.audience,
        keyid: 'prazo-zero-jwt-key',
      }
    );

    // Store refresh token in Redis with expiration only if requested
    if (storeRefreshToken) {
      await this.storeRefreshToken(userId, refreshToken);
    }

    return { accessToken, refreshToken };
  }

  /**
   * Validate any JWT token
   */
  async validateToken(token: string): Promise<JWTPayload> {
    try {
      const decoded = verify(token, this.secret, {
        issuer: this.issuer,
        audience: this.audience,
      }) as JWTPayload;

      return decoded;
    } catch (error) {
      throw new Error(`Invalid token: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Refresh token and generate new pair
   */
  async refreshTokenPair(refreshToken: string): Promise<TokenPair> {
    // 1. Validate the refresh token
    const decoded = await this.validateToken(refreshToken);
    
    if (decoded.type !== 'refresh') {
      throw new Error('Invalid token type for refresh');
    }

    // 2. Check if refresh token exists in Redis
    const isValid = await this.isRefreshTokenValid(decoded.sub, refreshToken);
    if (!isValid) {
      throw new Error('Refresh token not found or expired');
    }

    // 3. Generate new token pair (but don't store refresh token yet)
    const newTokenPair = await this.generateTokenPair(
      decoded.sub,
      decoded.email,
      decoded.name || '',
      false // Don't store refresh token automatically
    );

    // 4. Rotate refresh tokens (validate old, store new)
    await this.rotateRefreshToken(decoded.sub, refreshToken, newTokenPair.refreshToken);

    return newTokenPair;
  }

  /**
   * Store refresh token in Redis
   */
  private async storeRefreshToken(userId: string, refreshToken: string): Promise<void> {
    try {
      const redis = await getRedisClient();
      const key = `refresh_token:${userId}`;
      
      // Store with 7 days expiration (same as token expiry)
      await redis.setEx(key, 7 * 24 * 60 * 60, refreshToken);
    } catch (error) {
      console.error('Error storing refresh token:', error);
      throw new Error('Failed to store refresh token');
    }
  }

  /**
   * Check if refresh token is valid in Redis
   */
  private async isRefreshTokenValid(userId: string, refreshToken: string): Promise<boolean> {
    try {
      const redis = await getRedisClient();
      const key = `refresh_token:${userId}`;
      const storedToken = await redis.get(key);
      
      return storedToken === refreshToken;
    } catch (error) {
      console.error('Error checking refresh token:', error);
      return false;
    }
  }

  /**
   * Rotate refresh token (remove old, store new)
   */
  private async rotateRefreshToken(
    userId: string,
    oldRefreshToken: string,
    newRefreshToken: string
  ): Promise<void> {
    try {
      const redis = await getRedisClient();
      const key = `refresh_token:${userId}`;
      
      // Verify the old token before rotation
      const storedToken = await redis.get(key);
      if (storedToken !== oldRefreshToken) {
        throw new Error('Refresh token mismatch');
      }

      // Store new refresh token
      await redis.setEx(key, 7 * 24 * 60 * 60, newRefreshToken);
    } catch (error) {
      console.error('Error rotating refresh token:', error);
      throw new Error('Failed to rotate refresh token');
    }
  }

  /**
   * Invalidate refresh token (logout)
   */
  async invalidateRefreshToken(userId: string): Promise<void> {
    try {
      const redis = await getRedisClient();
      const key = `refresh_token:${userId}`;
      await redis.del(key);
    } catch (error) {
      console.error('Error invalidating refresh token:', error);
      throw new Error('Failed to invalidate refresh token');
    }
  }

  /**
   * Extract user ID from token
   */
  async getUserIdFromToken(token: string): Promise<string> {
    const decoded = await this.validateToken(token);
    return decoded.sub;
  }
}
