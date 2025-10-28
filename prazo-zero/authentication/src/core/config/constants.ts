export const AUTH_SERVICE_URL =
  import.meta.env.MODE === 'production'
    ? 'http://api.prazozero.com.br:3001/'
    : 'http://localhost:3001';

export const SIDEBAR_URL = import.meta.env.VITE_SIDEBAR_URL || '/';

export const OTP_LENGTH = 6;
export const OTP_RESEND_COUNTDOWN = 60;

export const OAUTH_STORAGE_KEY = 'oauth_redirect_pending';
