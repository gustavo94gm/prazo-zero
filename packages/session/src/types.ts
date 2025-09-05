export interface UserSession {
  user: {
    id: string;
    email: string;
    name: string;
    emailVerified: boolean;
    avatar?: string;
    createdAt: Date;
    updatedAt: Date;
  };

  company: {
    id: string;
    name: string;
    slug: string;
    logo?: string;
    settings: {
      timezone: string;
      locale: string;
    };
  };

  preferences: {
    theme: 'light' | 'dark' | 'system';
    language: 'pt-BR' | 'en-US';
    notifications: {
      email: boolean;
    };
  };

  session: {
    token: string;
    refreshToken: string;
    expiresAt: Date;
    createdAt: Date;
    lastActivity: Date;
    ipAddress?: string;
    userAgent?: string;
  };

  permissions: string[];
}

export type UserPreferences = UserSession['preferences'];
