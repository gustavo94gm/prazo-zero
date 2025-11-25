import { useEffect, useState } from 'react';
import { sessionManager } from '@prazo-zero/session';

export function useNotificationDaysBeforeExpiry(): number {
  const [notificationDays, setNotificationDays] = useState<number>(() => {
    return sessionManager.getNotificationDaysBeforeExpiry();
  });

  useEffect(() => {
    const updateNotificationDays = () => {
      const days = sessionManager.getNotificationDaysBeforeExpiry();
      setNotificationDays(days);
    };

    sessionManager.on('onSessionChanged', updateNotificationDays);

    return () => {
      sessionManager.off('onSessionChanged', updateNotificationDays);
    };
  }, []);

  return notificationDays;
}
