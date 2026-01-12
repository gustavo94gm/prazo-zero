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

    console.log(
      'Quantidade de dias para notificação de vencimento:',
      notificationDays
    );

    return () => {
      sessionManager.off('onSessionChanged', updateNotificationDays);
    };
  }, []);

  return notificationDays;
}
