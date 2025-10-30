import { z } from 'zod';
import * as react_jsx_runtime from 'react/jsx-runtime';
import * as react from 'react';
import { ReactNode } from 'react';

declare const magicLinkSchema: z.ZodObject<{
    email: z.ZodEmail;
    name: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
declare const otpSchema: z.ZodObject<{
    email: z.ZodEmail;
    otp: z.ZodString;
}, z.core.$strip>;
type MagicLinkInput = z.infer<typeof magicLinkSchema>;
type OTPInput = z.infer<typeof otpSchema>;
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
    user: User;
    token: string;
    expiresAt: string;
}

interface AuthClientOptions {
    baseURL: string;
    authServiceURL?: string;
}
/**
 * AuthClient é um cliente de API para os endpoints de autenticação.
 * Ele não gerencia estado, apenas executa as requisições.
 * A gestão da sessão é delegada ao `sessionManager`.
 */
declare class AuthClient {
    private readonly authServiceURL;
    constructor(options: AuthClientOptions);
    private request;
    signOut(): Promise<void>;
    checkEmail(email: string): Promise<{
        exists: boolean;
    }>;
    signInWithProvider(provider: 'google'): void;
    sendMagicLink(data: MagicLinkInput): Promise<void>;
    signUp(data: {
        email: string;
        name: string;
    }): Promise<void>;
    verifyMagicLink(token: string): Promise<void>;
    sendOTP(data: {
        email: string;
    }): Promise<void>;
    verifyOTP(data: OTPInput): Promise<void>;
    refreshToken(refreshToken: string): Promise<void>;
}
declare const createAuthClient: (options: AuthClientOptions) => AuthClient;

declare class AuthApiError extends Error {
    readonly status: number;
    readonly data: any;
    constructor(message: string, status: number, data: any);
}
declare class AuthNetworkError extends Error {
    constructor(message: string);
}

interface AuthContextValue {
    user: User | null;
    isLoading: boolean;
    isAuthenticated: boolean;
    authClient: AuthClient;
    signOut: () => Promise<void>;
}
declare const AuthContext: react.Context<AuthContextValue | null>;
interface AuthProviderProps {
    children: ReactNode;
    authClient: AuthClient;
}
declare function AuthProvider({ children, authClient }: AuthProviderProps): react_jsx_runtime.JSX.Element;

declare function useAuth(): AuthContextValue;
declare function useUser(): User | null;
declare function useIsAuthenticated(): boolean;
declare function useAuthLoading(): boolean;

export { AuthApiError, AuthClient, type AuthClientOptions, AuthContext, type AuthContextValue, AuthNetworkError, AuthProvider, type AuthProviderProps, type MagicLinkInput, type OTPInput, type Session, type User, createAuthClient, magicLinkSchema, otpSchema, useAuth, useAuthLoading, useIsAuthenticated, useUser };
