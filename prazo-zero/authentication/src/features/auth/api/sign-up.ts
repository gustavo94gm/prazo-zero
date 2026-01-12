import { authClient } from '@/features/auth/api/auth-client';

export async function signUp(email: string, name: string) {
  return await authClient.signUp({ email, name });
}
