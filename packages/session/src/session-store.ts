import { UserSession } from './types';
import { storage } from './utils/storage';
import { encrypt, decrypt } from './utils/encryption';
import { isValidSession } from './utils/validation';

const SESSION_KEY = 'user_session';

export const sessionStore = {
  get: (): UserSession | null => {
    const encryptedSession = storage.getItem(SESSION_KEY);
    if (!encryptedSession) {
      return null;
    }

    try {
      const decryptedSession = decrypt(encryptedSession);
      const session = JSON.parse(decryptedSession, (key, value) => {
        if (
          ['createdAt', 'updatedAt', 'expiresAt', 'lastActivity'].includes(key)
        ) {
          return new Date(value);
        }
        return value;
      });

      if (isValidSession(session)) {
        return session;
      }
      return null;
    } catch (error) {
      console.error('Failed to get session from store', error);
      sessionStore.clear();
      return null;
    }
  },

  set: (session: UserSession): void => {
    try {
      const sessionString = JSON.stringify(session);
      const encryptedSession = encrypt(sessionString);
      storage.setItem(SESSION_KEY, encryptedSession);
    } catch (error) {
      console.error('Failed to set session in store', error);
    }
  },

  clear: (): void => {
    storage.removeItem(SESSION_KEY);
  },
};
