import { create } from "zustand";
import { calculateDaysUntilExpiration } from "@/utils/dateUtils";
import toast from "react-hot-toast";

const ALERT_DAYS_KEY = "alert-days-config";
const DEFAULT_ALERT_DAYS = 14;

// Client-only localStorage access to prevent hydration issues
const getStoredAlertDays = (): number => {
  if (typeof window === 'undefined') return DEFAULT_ALERT_DAYS;
  
  try {
    const stored = localStorage.getItem(ALERT_DAYS_KEY);
    return stored ? Number(stored) : DEFAULT_ALERT_DAYS;
  } catch {
    return DEFAULT_ALERT_DAYS;
  }
};

// Client-only localStorage write
const setStoredAlertDays = (days: number): void => {
  if (typeof window === 'undefined') return;
  
  try {
    localStorage.setItem(ALERT_DAYS_KEY, days.toString());
  } catch {
    console.warn('Failed to save alert days to localStorage');
  }
};

interface Product {
  id: number;
  nome_do_produto: string;
  data_de_validade: string;
  lote: string;
  quantidade_em_estoque: number;
  ean: string;
  peso_do_produto: number;
  data_de_cadastro: string;
  mercado_id: number;
  produto_ean: string;
  // Campos de compatibilidade
  data_de_validade_do_produto?: string;
  lote_do_produto?: string;
}

interface ProductWithStatus extends Product {
  status: "normal" | "near_expiration" | "expired";
  daysUntilExpiration?: number;
}

interface ProductStore {
  products: ProductWithStatus[];
  notifications: {
    nearExpiration: ProductWithStatus[];
    expired: ProductWithStatus[];
  };
  alertDays: number;
  isLoading: boolean;
  isHydrated: boolean;
  
  // Actions
  setProducts: (products: Product[]) => void;
  updateProductStatus: () => void;
  setAlertDays: (days: number) => void;
  initializeRealtimeSubscription: () => () => void;
  getProducts: () => ProductWithStatus[];
  refreshProducts: () => Promise<void>;
  hydrate: () => void;
}

let listeners: (() => void)[] = [];

export const useProductStore = create<ProductStore>((set, get) => ({
  products: [],
  notifications: {
    nearExpiration: [],
    expired: [],
  },
  alertDays: DEFAULT_ALERT_DAYS, // Start with default, hydrate later
  isLoading: true,
  isHydrated: false,

  hydrate: () => {
    if (typeof window !== 'undefined') {
      const storedAlertDays = getStoredAlertDays();
      set({ 
        alertDays: storedAlertDays,
        isHydrated: true 
      });
    }
  },

  getProducts: () => {
    const state = get();
    return [...state.products];
  },

  setAlertDays: (days: number) => {
    console.log("Atualizando dias de alerta para:", days);
    setStoredAlertDays(days);
    set({ alertDays: days });
    get().updateProductStatus();
  },

  refreshProducts: async () => {
    set({ isLoading: true });
    try {
      const response = await fetch('/api/products');
      const result = await response.json();
      
      if (result.success && result.data) {
        console.log(`Carregados ${result.data.length} produtos do database service`);
        get().setProducts(result.data);
      } else {
        console.error('Erro ao carregar produtos:', result.error);
        toast.error('Erro ao carregar produtos');
      }
    } catch (error) {
      console.error('Erro ao buscar produtos:', error);
      toast.error('Erro de conexão ao buscar produtos');
    } finally {
      set({ isLoading: false });
    }
  },

  initializeRealtimeSubscription: () => {
    // Esta função agora retorna um cleanup function
    // A lógica real de subscription será feita no componente que usa o WebSocket
    const cleanup = () => {
      // Cleanup listeners
      listeners = [];
    };

    // Carregar produtos iniciais apenas se não estiver carregando
    const state = get();
    if (!state.isLoading) {
      get().refreshProducts();
    }

    return cleanup;
  },

  setProducts: (products) => {
    const { alertDays } = get();

    const productsWithStatus = products.map((product) => {
      try {
        if (!product.nome_do_produto || !product.data_de_validade) {
          return { ...product, status: "normal" as const };
        }

        const daysUntilExpiration = calculateDaysUntilExpiration(
          product.data_de_validade
        );
        let status: "normal" | "near_expiration" | "expired" = "normal";

        if (daysUntilExpiration < 0) {
          status = "expired";
        } else if (daysUntilExpiration <= alertDays) {
          status = "near_expiration";
        }

        return {
          ...product,
          status,
          daysUntilExpiration,
        };
      } catch (error) {
        console.error("Erro ao processar produto:", error);
        return { ...product, status: "normal" as const };
      }
    });

    set({
      products: productsWithStatus,
    });

    const silentUpdate = () => {
      const { products, alertDays } = get();

      const notifications = products.reduce<{
        nearExpiration: ProductWithStatus[];
        expired: ProductWithStatus[];
      }>(
        (acc, product) => {
          const daysUntilExpiration = calculateDaysUntilExpiration(
            product.data_de_validade ||
              product.data_de_validade_do_produto ||
              ""
          );

          if (daysUntilExpiration < 0) {
            acc.expired.push({
              ...product,
              status: "expired",
              daysUntilExpiration,
            });
          } else if (daysUntilExpiration <= alertDays) {
            acc.nearExpiration.push({
              ...product,
              status: "near_expiration",
              daysUntilExpiration,
            });
          }

          return acc;
        },
        { nearExpiration: [], expired: [] }
      );

      notifications.nearExpiration.sort(
        (a, b) => (a.daysUntilExpiration || 0) - (b.daysUntilExpiration || 0)
      );

      notifications.expired.sort(
        (a, b) => (b.daysUntilExpiration || 0) - (a.daysUntilExpiration || 0)
      );

      set({ notifications });
    };

    silentUpdate();

    listeners.forEach((listener) => listener());
  },

  updateProductStatus: () => {
    const { products, alertDays } = get();

    const notifications = products.reduce<{
      nearExpiration: ProductWithStatus[];
      expired: ProductWithStatus[];
    }>(
      (acc, product) => {
        const daysUntilExpiration = calculateDaysUntilExpiration(
          product.data_de_validade || product.data_de_validade_do_produto || ""
        );

        if (daysUntilExpiration < 0) {
          acc.expired.push({
            ...product,
            status: "expired",
            daysUntilExpiration,
          });
        } else if (daysUntilExpiration <= alertDays) {
          acc.nearExpiration.push({
            ...product,
            status: "near_expiration",
            daysUntilExpiration,
          });
        }

        return acc;
      },
      { nearExpiration: [], expired: [] }
    );

    notifications.nearExpiration.sort(
      (a, b) => (a.daysUntilExpiration || 0) - (b.daysUntilExpiration || 0)
    );

    notifications.expired.sort(
      (a, b) => (b.daysUntilExpiration || 0) - (a.daysUntilExpiration || 0)
    );

    console.log("Resumo das notificações:", {
      totalProdutos: products.length,
      totalProdutosVencidos: notifications.expired.length,
      totalProdutosProximosAoVencimento: notifications.nearExpiration.length,
    });

    set({ notifications });
  },
}));

export const subscribeToProductChanges = (
  callback: () => void
): (() => void) => {
  listeners.push(callback);

  const unsubscribe = useProductStore.subscribe((state, prevState) => {
    if (state.products !== prevState.products) {
      callback();
    }
  });

  return () => {
    listeners = listeners.filter((listener) => listener !== callback);
    unsubscribe();
  };
};

export type { ProductWithStatus };
