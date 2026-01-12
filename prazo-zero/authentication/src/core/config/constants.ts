export const AUTH_SERVICE_URL =
  import.meta.env.MODE === 'production'
    ? 'https://auth.prazozero.com.br'
    : 'http://localhost:3001';

export const SIDEBAR_URL = import.meta.env.VITE_SIDEBAR_URL || '/';

export const OTP_LENGTH = 6;
export const OTP_RESEND_COUNTDOWN = 60;

export const OAUTH_STORAGE_KEY = 'oauth_redirect_pending';
