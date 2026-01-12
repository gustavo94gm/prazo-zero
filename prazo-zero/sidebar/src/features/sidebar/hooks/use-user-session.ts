import { useEffect, useState } from 'react';
import {
  getUserFullName,
  getUserEmail,
  sessionManager,
} from '@prazo-zero/session';

interface UseUserSessionReturn {
  displayName: string | null;
  displayEmail: string | null;
  avatarSrc: string | undefined;
  initials: string;
}

export function useUserSession(): UseUserSessionReturn {
  const session = sessionManager.getSession?.();

  const [displayName, setDisplayName] = useState<string | null>(
    getUserFullName() || session?.user?.name || 'Usuário'
  );
  const [displayEmail, setDisplayEmail] = useState<string | null>(
    getUserEmail() ?? session?.user?.email ?? null
  );
  const [avatarSrc, setAvatarSrc] = useState<string | undefined>(
    session?.user?.avatar
  );

  useEffect(() => {
    const current = sessionManager.getSession?.();
    setDisplayName(getUserFullName() || current?.user?.name || 'Usuário');
    setDisplayEmail(getUserEmail() ?? current?.user?.email ?? 'm@example.com');
    setAvatarSrc(current?.user?.avatar);

    const onSessionChanged = () => {
      const updated = sessionManager.getSession?.();
      setDisplayName(getUserFullName() || updated?.user?.name || 'Usuário');
      setDisplayEmail(
        getUserEmail() ?? updated?.user?.email ?? 'm@example.com'
      );
      setAvatarSrc(updated?.user?.avatar);
    };

    sessionManager.on('onSessionChanged', onSessionChanged);

    return () => {
      sessionManager.off('onSessionChanged', onSessionChanged);
    };
  }, []);

  const getInitials = (name: string | null): string => {
    if (!name) return 'US';
    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  return {
    displayName,
    displayEmail,
    avatarSrc,
    initials: getInitials(displayName),
  };
}
