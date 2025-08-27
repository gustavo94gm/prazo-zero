import { FastifyRequest, FastifyReply } from 'fastify';
import { SessionService } from '../services/session.service.js';
import { JWTService } from '../services/jwt.service.js';
import {
  LoginRequest,
  SignUpRequest,
  RefreshTokenRequest,
  LoginResponse,
  RefreshTokenResponse,
  UserResponse,
  ErrorResponse,
} from '../types/auth.types.js';

export class JWTAuthController {
  private sessionService: SessionService;
  private jwtService: JWTService;

  constructor() {
    this.sessionService = new SessionService();
    this.jwtService = new JWTService();
  }

  /**
   * POST /api/v1/auth/login
   * Authenticate user and return JWT tokens
   */
  async login(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { email, password } = request.body as LoginRequest;

      if (!email || !password) {
        return reply.status(400).send({
          error: 'Missing required fields',
          code: 'VALIDATION_ERROR',
          message: 'Email and password are required',
        } as ErrorResponse);
      }

      const authResult = await this.sessionService.authenticateUser(
        email,
        password
      );

      if (!authResult) {
        return reply.status(401).send({
          error: 'Invalid credentials',
          code: 'AUTHENTICATION_FAILED',
        } as ErrorResponse);
      }

      const jwtTokens = await this.sessionService.generateJWTTokens(
        authResult.user.id,
        authResult.user.email,
        authResult.user.name
      );

      const response: LoginResponse = {
        user: {
          id: authResult.user.id,
          email: authResult.user.email,
          name: authResult.user.name,
          emailVerified: authResult.user.emailVerified,
        },
        tokens: {
          accessToken: jwtTokens.accessToken,
          refreshToken: jwtTokens.refreshToken,
        },
      };

      request.log.info(`User ${email} logged in successfully`);
      return reply.status(200).send(response);
    } catch (error) {
      request.log.error('Login error:', error);
      return reply.status(500).send({
        error: 'Internal server error',
        code: 'LOGIN_FAILED',
      } as ErrorResponse);
    }
  }

  /**
   * POST /api/v1/auth/refresh
   * Refresh JWT access token using refresh token
   */
  async refreshToken(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { refreshToken } = request.body as RefreshTokenRequest;

      if (!refreshToken) {
        return reply.status(400).send({
          error: 'Missing refresh token',
          code: 'VALIDATION_ERROR',
        } as ErrorResponse);
      }

      const newTokens = await this.sessionService.refreshJWTTokens(
        refreshToken
      );

      const response: RefreshTokenResponse = {
        tokens: {
          accessToken: newTokens.accessToken,
          refreshToken: newTokens.refreshToken,
        },
      };

      request.log.info('Tokens refreshed successfully');
      return reply.status(200).send(response);
    } catch (error) {
      request.log.error('Token refresh error:', error);
      return reply.status(401).send({
        error: 'Invalid or expired refresh token',
        code: 'TOKEN_REFRESH_FAILED',
      } as ErrorResponse);
    }
  }

  /**
   * POST /api/v1/auth/logout
   * Invalidate refresh token and logout user
   */
  async logout(request: FastifyRequest, reply: FastifyReply) {
    try {
      const authHeader = request.headers.authorization;

      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return reply.status(400).send({
          error: 'Missing or invalid authorization header',
          code: 'VALIDATION_ERROR',
        } as ErrorResponse);
      }

      const accessToken = authHeader.substring(7);

      const decoded = await this.sessionService.validateJWTToken(accessToken);

      await this.sessionService.invalidateJWTTokens(decoded.sub);

      request.log.info(`User ${decoded.sub} logged out successfully`);
      return reply.status(200).send({
        message: 'Logged out successfully',
      });
    } catch (error) {
      request.log.error('Logout error:', error);
      return reply.status(500).send({
        error: 'Internal server error',
        code: 'LOGOUT_FAILED',
      } as ErrorResponse);
    }
  }

  /**
   * GET /api/v1/auth/me
   * Get current user information from JWT token
   */
  async getCurrentUser(request: FastifyRequest, reply: FastifyReply) {
    try {
      const authHeader = request.headers.authorization;

      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return reply.status(401).send({
          error: 'Missing or invalid authorization header',
          code: 'UNAUTHORIZED',
        } as ErrorResponse);
      }

      const accessToken = authHeader.substring(7);

      const decoded = await this.sessionService.validateJWTToken(accessToken);

      const response: UserResponse = {
        id: decoded.sub,
        email: decoded.email,
        name: decoded.name || '',
        emailVerified: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      return reply.status(200).send(response);
    } catch (error) {
      request.log.error('Get current user error:', error);
      return reply.status(401).send({
        error: 'Invalid or expired token',
        code: 'INVALID_TOKEN',
      } as ErrorResponse);
    }
  }

  /**
   * POST /api/v1/auth/signup
   * Create new user account and return JWT tokens
   */
  async signup(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { email, password, name } = request.body as SignUpRequest;

      if (!email || !password || !name) {
        return reply.status(400).send({
          error: 'Missing required fields',
          code: 'VALIDATION_ERROR',
          message: 'Email, password, and name are required',
        } as ErrorResponse);
      }

      const authResult = await this.sessionService.createUser(
        email,
        password,
        name
      );

      if (!authResult) {
        return reply.status(400).send({
          error: 'Failed to create user',
          code: 'USER_CREATION_FAILED',
          message: 'Email might already be in use',
        } as ErrorResponse);
      }

      const jwtTokens = await this.sessionService.generateJWTTokens(
        authResult.user.id,
        authResult.user.email,
        authResult.user.name
      );

      const response: LoginResponse = {
        user: {
          id: authResult.user.id,
          email: authResult.user.email,
          name: authResult.user.name,
          emailVerified: authResult.user.emailVerified,
        },
        tokens: {
          accessToken: jwtTokens.accessToken,
          refreshToken: jwtTokens.refreshToken,
        },
      };

      request.log.info(`User ${email} created and logged in successfully`);
      return reply.status(201).send(response);
    } catch (error) {
      request.log.error('Signup error:', error);
      return reply.status(500).send({
        error: 'Internal server error',
        code: 'SIGNUP_FAILED',
      } as ErrorResponse);
    }
  }

  /**
   * GET /api/v1/auth/me - Get current user info from JWT
   */
  async getMe(request: FastifyRequest, reply: FastifyReply) {
    try {
      const authHeader = request.headers.authorization;
      if (!authHeader?.startsWith('Bearer ')) {
        return reply.status(401).send({
          error: 'Missing or invalid Authorization header',
          code: 'MISSING_AUTH_HEADER',
        } as ErrorResponse);
      }

      const token = authHeader.substring(7);
      const decoded = await this.jwtService.validateToken(token);

      return reply.send({
        user: {
          id: decoded.sub,
          email: decoded.email,
          name: decoded.name,
        },
      });
    } catch (error) {
      request.log.error('Get me error:', error);
      return reply.status(401).send({
        error: 'Invalid or expired token',
        code: 'INVALID_TOKEN',
      } as ErrorResponse);
    }
  }

  /**
   * POST /api/v1/auth/test-token - Generate test JWT (DEV ONLY)
   */
  async generateTestToken(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { email, name, userId } = request.body as {
        email: string;
        name?: string;
        userId?: string;
      };

      const testUserId = userId || `test-user-${Date.now()}`;
      const testName = name || 'Test User';

      const tokens = await this.jwtService.generateTokenPair(
        testUserId,
        email,
        testName
      );

      return reply.send({
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
        user: {
          id: testUserId,
          email,
          name: testName,
        },
      });
    } catch (error) {
      request.log.error('Test token generation error:', error);
      return reply.status(500).send({
        error: 'Failed to generate test token',
        code: 'TEST_TOKEN_FAILED',
      } as ErrorResponse);
    }
  }
}
