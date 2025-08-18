import { createAuthClient } from '@prazo-zero/auth-sdk';

// Configuration for the auth client
const AUTH_SERVICE_URL = import.meta.env.VITE_AUTH_SERVICE_URL || 'http://localhost:3001';

export const authClient = createAuthClient({
  baseURL: AUTH_SERVICE_URL,
  timeout: 10000,
});

export default authClient;
