const isDevelopment = process.env.NODE_ENV === 'development';

export const logger = {
  debug: (...args: any[]) => {
    if (isDevelopment) {
      console.log('[AuthSDK]', ...args);
    }
  },
  warn: (...args: any[]) => {
    if (isDevelopment) {
      console.warn('[AuthSDK]', ...args);
    }
  },
  error: (...args: any[]) => {
    console.error('[AuthSDK]', ...args);
  },
};
