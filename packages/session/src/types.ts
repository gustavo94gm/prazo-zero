export interface SessionData {
  userId: string;
  email: string;
  role: string;
  firstName?: string;
  lastName?: string;
  accessToken?: string;
  expiresAt: number; // Unix timestamp
  issuedAt: number; // Unix timestamp
  sessionId: string;
  companyId?: string;
  notificationDaysBeforeExpiry?: number;
}

export interface User {
  id: string;
  email: string;
  name: string;
  emailVerified: boolean;
  avatar?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Session {
  token: string;
  refreshToken: string;
  expiresAt: Date;
  createdAt: Date;
  lastActivity: Date;
  ipAddress?: string;
  userAgent?: string;
}

export interface CompanySettings {
  notificationDaysBeforeExpiry?: number;
  [key: string]: any;
}

export interface UserSession {
  user: User;
  company: any;
  preferences: any;
  session: Session;
  permissions: string[];
  companySettings?: CompanySettings;
}

export interface CookieOptions {
  domain?: string;
  path?: string;
  secure?: boolean;
  httpOnly?: boolean;
  sameSite?: 'lax' | 'strict' | 'none';
  maxAge?: number;
  expires?: Date;
}

export interface SessionConfig {
  cookieName: string;
  cookieOptions: CookieOptions;
}
