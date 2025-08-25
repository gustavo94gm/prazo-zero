import { z } from 'zod';

export const magicLinkSchema = z.object({
  email: z.email('Por favor, insira um endereço de e-mail válido'),
});

export const otpSchema = z.object({
  email: z.email('Por favor, insira um endereço de e-mail válido'),
  otp: z.string().length(6, 'OTP must be 6 digits'),
});

export type MagicLinkInput = z.infer<typeof magicLinkSchema>;
export type OTPInput = z.infer<typeof otpSchema>;

export interface User {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  avatar?: string;
  emailVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  user?: User;
  token?: string;
  refreshToken?: string;
  success: boolean;
  error?: string;
}

export interface Session {
  user: User;
  token: string;
  expiresAt: string;
}
