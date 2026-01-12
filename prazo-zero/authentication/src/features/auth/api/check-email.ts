import { authClient } from '@/features/auth/api/auth-client';

export async function checkEmail(email: string) {
  return await authClient.checkEmail(email);
}
