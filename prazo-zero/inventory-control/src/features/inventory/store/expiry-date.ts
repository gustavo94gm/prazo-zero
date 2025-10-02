import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface ExpiryDate {
  productId: string;
  date: string;
  updatedAt: string;
}

interface ExpiryDateStore {
  expiryDates: Record<string, ExpiryDate>;
  setExpiryDate: (productId: string, date: string) => void;
  getExpiryDate: (productId: string) => string | undefined;
  removeExpiryDate: (productId: string) => void;
  clearAll: () => void;
}

export const useExpiryDateStore = create<ExpiryDateStore>()(
  persist(
    (set, get) => ({
      expiryDates: {},

      setExpiryDate: (productId: string, date: string) => {
        set((state) => ({
          expiryDates: {
            ...state.expiryDates,
            [productId]: {
              productId,
              date,
              updatedAt: new Date().toISOString(),
            },
          },
        }));
      },

      getExpiryDate: (productId: string) => {
        return get().expiryDates[productId]?.date;
      },

      removeExpiryDate: (productId: string) => {
        set((state) => {
          const newDates = { ...state.expiryDates };
          delete newDates[productId];
          return { expiryDates: newDates };
        });
      },

      clearAll: () => {
        set({ expiryDates: {} });
      },
    }),
    {
      name: 'inventory-expiry-dates',
    }
  )
);
