export const AUTH_SERVICE_URL =
  import.meta.env.VITE_AUTH_SERVICE_URL || 'http://localhost:8000';

export const SIDEBAR_URL = import.meta.env.VITE_SIDEBAR_URL || '/';

export const OTP_LENGTH = 6;
export const OTP_RESEND_COUNTDOWN = 60;
export const REDIRECT_DELAY = 1500;

export const OAUTH_STORAGE_KEY = 'oauth_redirect_pending';
