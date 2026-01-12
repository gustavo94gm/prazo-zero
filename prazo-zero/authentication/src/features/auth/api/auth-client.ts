import { createAuthClient } from '@prazo-zero/auth-sdk';
import { AUTH_SERVICE_URL } from '@/core/config/constants';

export const authClient = createAuthClient({
  baseURL: AUTH_SERVICE_URL,
});
