import { authClient } from '@/features/auth/api/auth-client';

export async function sendOTP(email: string) {
  return await authClient.sendOTP({ email });
}
