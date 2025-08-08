"use client";

import { useEffect } from 'react';
import { useProductStore } from '@/store/useProductStore';

export function StoreHydrator() {
  const hydrate = useProductStore((state) => state.hydrate);
  const isHydrated = useProductStore((state) => state.isHydrated);

  useEffect(() => {
    if (!isHydrated) {
      hydrate();
    }
  }, [hydrate, isHydrated]);

  return null;
}
