import { createAuthClient } from '@prazo-zero/auth-sdk';

export const authClient = createAuthClient({
  baseURL: 'http://localhost:8000',
});
