import { createAuthClient } from '@prazo-zero/auth-sdk';

const AUTH_SERVICE_URL =
  import.meta.env.MODE === 'production'
    ? 'https://auth.prazozero.com.br'
    : 'http://localhost:3001';

export const authClient = createAuthClient({
  baseURL: AUTH_SERVICE_URL,
});
