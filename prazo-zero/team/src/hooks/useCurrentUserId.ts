import { useEffect, useState } from 'react';
import { getUserId } from '@prazo-zero/session';

export function useCurrentUserId() {
  const [userId, setUserId] = useState<string | null>(() => {
    try {
      return getUserId();
    } catch {
      return null;
    }
  });

  useEffect(() => {
    setUserId(() => {
      try {
        return getUserId();
      } catch {
        return null;
      }
    });
  }, []);

  return userId;
}
