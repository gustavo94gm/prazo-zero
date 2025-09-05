import { UserSession } from '../types';

export function isValidSession(session: unknown): session is UserSession {
  if (!session || typeof session !== 'object') {
    return false;
  }

  const s = session as UserSession;
  return (
    typeof s.user?.id === 'string' &&
    typeof s.session?.token === 'string' &&
    s.session.expiresAt instanceof Date &&
    s.session.expiresAt.getTime() > Date.now()
  );
}
