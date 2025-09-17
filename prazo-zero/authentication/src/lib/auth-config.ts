import { createAuthClient } from '@prazo-zero/auth-sdk';

const AUTH_SERVICE_URL =
  import.meta.env.VITE_AUTH_SERVICE_URL || 'http://localhost:8000';

export const authClient = createAuthClient({
  baseURL: AUTH_SERVICE_URL,
  timeout: 10000,
});

export default authClient;
