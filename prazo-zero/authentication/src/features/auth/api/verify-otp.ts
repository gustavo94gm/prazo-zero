import { authClient } from '@/features/auth/api/auth-client';

export async function verifyOTP(email: string, otp: string) {
  return await authClient.verifyOTP({ email, otp });
}
