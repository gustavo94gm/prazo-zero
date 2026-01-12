import { authClient } from '@/features/auth/api/auth-client';

export type SupportedProvider = 'google';

export async function signInWithProvider(provider: SupportedProvider) {
  return authClient.signInWithProvider(provider);
}
