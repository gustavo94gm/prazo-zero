import { z } from 'zod';

export const magicLinkSchema = z.object({
  email: z.email('Por favor, insira um endereço de e-mail válido'),
  name: z.string().optional(),
});

export const otpSchema = z.object({
  email: z.email('Por favor, insira um endereço de e-mail válido'),
  otp: z.string().length(6, 'O código OTP deve ter 6 dígitos'),
});

export type MagicLinkInput = z.infer<typeof magicLinkSchema>;
export type OTPInput = z.infer<typeof otpSchema>;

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
  user: User;
  token: string;
  expiresAt: string;
}
