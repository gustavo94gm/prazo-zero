interface SessionData {
    userId: string;
    email: string;
    role: string;
    firstName?: string;
    lastName?: string;
    accessToken?: string;
    expiresAt: number;
    issuedAt: number;
    sessionId: string;
}
interface User {
    id: string;
    email: string;
    name: string;
    emailVerified: boolean;
    avatar?: string;
    createdAt: string;
    updatedAt: string;
}
interface Session {
    token: string;
    refreshToken: string;
    expiresAt: Date;
    createdAt: Date;
    lastActivity: Date;
    ipAddress?: string;
    userAgent?: string;
}
interface UserSession {
    user: User;
    company: any;
    preferences: any;
    session: Session;
    permissions: string[];
}
interface CookieOptions {
    domain?: string;
    path?: string;
    secure?: boolean;
    httpOnly?: boolean;
    sameSite?: 'lax' | 'strict' | 'none';
    maxAge?: number;
    expires?: Date;
}
interface SessionConfig {
    cookieName: string;
    cookieOptions: CookieOptions;
}

type SessionEvent = 'onSessionChanged';
type SessionCallback = (session: UserSession | null) => void;
declare class SessionManager {
    private config;
    private eventListeners;
    private readonly storageKey;
    constructor(config: SessionConfig);
    /**
     * @deprecated Use getSessionData() instead. Cookies are now HttpOnly for security.
     */
    getSessionCookie(): string | undefined;
    setSession(sessionData: SessionData): void;
    clearSession(): void;
    isSessionValid(): boolean;
    getSessionData(): SessionData | null;
    getUserId(): string | null;
    getUserEmail(): string | null;
    getUserRole(): string | null;
    getUserFullName(): string | null;
    getSessionId(): string | null;
    hasRole(role: string): boolean;
    hasAnyRole(roles: string[]): boolean;
    on(event: SessionEvent, callback: SessionCallback): void;
    off(event: SessionEvent, callback?: SessionCallback): void;
    private notifySessionChanged;
    getSession(): UserSession | null;
    fetchSession(): Promise<UserSession | null>;
    getAuthHeaders(): Promise<Record<string, string>>;
}

declare function setBrowserCookie(name: string, value: string, options?: Record<string, any>): void;
declare function getBrowserCookie(name: string): string | undefined;
declare function deleteCookie(name: string, options?: Record<string, any>): void;

declare const DEFAULT_CONFIG: SessionConfig;
declare const defaultSessionManager: SessionManager;

declare function setSession(sessionData: SessionData): void;
declare function clearSession(): Promise<void>;
declare function isSessionValid(): boolean;
declare function getSessionData(): SessionData | null;
declare function getUserId(): string | null;
declare function getUserEmail(): string | null;
declare function getUserRole(): string | null;
declare function getUserFullName(): string | null;
declare function getSessionId(): string | null;
declare function getAccessToken(): string | null;
declare function hasRole(role: string): boolean;
declare function hasAnyRole(roles: string[]): boolean;

declare function getAuthHeaders(): Promise<Record<string, string>>;

export { type CookieOptions, DEFAULT_CONFIG, type SessionConfig, type SessionData, SessionManager, type UserSession, clearSession, deleteCookie, getAccessToken, getAuthHeaders, getBrowserCookie, getSessionData, getSessionId, getUserEmail, getUserFullName, getUserId, getUserRole, hasAnyRole, hasRole, isSessionValid, defaultSessionManager as sessionManager, setBrowserCookie, setSession };
