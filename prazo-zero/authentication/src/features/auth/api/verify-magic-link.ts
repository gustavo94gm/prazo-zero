import { authClient } from '@/features/auth/api/auth-client';

export async function verifyMagicLink(token: string) {
  return await authClient.verifyMagicLink(token);
}
