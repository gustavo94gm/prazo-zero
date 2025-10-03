import { authClient } from '@/features/auth/api/auth-client';

export async function sendMagicLink(email: string) {
  return await authClient.sendMagicLink({ email });
}
