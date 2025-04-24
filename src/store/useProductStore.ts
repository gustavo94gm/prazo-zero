import { create } from "zustand";
import { createClient } from "@/app/lib/supabase/client";
import { calculateDaysUntilExpiration } from "@/utils/dateUtils";
import { RealtimeChannel } from "@supabase/supabase-js";
import toast from "react-hot-toast";

const ALERT_DAYS_KEY = "alert-days-config";
const DEFAULT_ALERT_DAYS = 14;

const getStoredAlertDays = (): number => {
  try {
    const stored = localStorage.getItem(ALERT_DAYS_KEY);
    return stored ? Number(stored) : DEFAULT_ALERT_DAYS;
  } catch {
    return DEFAULT_ALERT_DAYS;
  }
};

interface Product {
  id: number;
  nome_do_produto: string;
  data_de_validade_do_produto: string;
  lote_do_produto: string;
  quantidade_em_estoque: number;
  ean: string;
  peso_do_produto: number;
  data_de_cadastro: string;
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
  setProducts: (products: Product[]) => void;
  updateProductStatus: () => void;
  setAlertDays: (days: number) => void;
  initializeRealtimeSubscription: () => () => void;
  isLoading: boolean;
  syncProductsFromDB: () => Promise<void>;
  forceUpdateTimestamp: number;
  getProducts: () => ProductWithStatus[];
}

let realtimeChannel: RealtimeChannel | null = null;
let listeners: (() => void)[] = [];

export const useProductStore = create<ProductStore>((set, get) => ({
  products: [],
  notifications: {
    nearExpiration: [],
    expired: [],
  },
  alertDays: getStoredAlertDays(),
  isLoading: true,
  forceUpdateTimestamp: Date.now(),

  getProducts: () => {
    const state = get();
    return [...state.products];
  },

  setAlertDays: (days: number) => {
    console.log("Atualizando dias de alerta para:", days);
    localStorage.setItem(ALERT_DAYS_KEY, days.toString());
    set({ alertDays: days });
    get().updateProductStatus();
  },

  initializeRealtimeSubscription: () => {
    if (realtimeChannel) {
      console.log("Usando canal Realtime existente");
      return () => {};
    }

    const supabase = createClient();

    const fetchInitialProducts = async () => {
      set({ isLoading: true });
      try {
        const { data: products, error } = await supabase
          .from("produtos")
          .select("*")
          .order("id", { ascending: false });

        if (error) throw error;

        if (products) {
          console.log(
            `Carregados ${products.length} produtos iniciais do banco de dados`
          );
          get().setProducts(products);
        }
      } catch (error) {
        console.error("Erro ao carregar produtos:", error);
      } finally {
        set({
          isLoading: false,
          forceUpdateTimestamp: Date.now(),
        });
      }
    };

    console.log("Criando novo canal Realtime");
    realtimeChannel = supabase
      .channel("produtos-changes")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "produtos",
        },
        (payload) => {
          let idToLog = "desconhecido";

          if (
            payload.new &&
            typeof payload.new === "object" &&
            "id" in payload.new
          ) {
            idToLog = payload.new.id as string;
          } else if (
            payload.old &&
            typeof payload.old === "object" &&
            "id" in payload.old
          ) {
            idToLog = payload.old.id as string;
          }

          console.log(
            "🔄 Realtime update recebido:",
            payload.eventType,
            "para o produto ID:",
            idToLog
          );

          const currentProducts = [...get().products];
          let updatedProducts: ProductWithStatus[] = [...currentProducts];

          switch (payload.eventType) {
            case "INSERT":
              const { alertDays } = get();
              const newProduct = payload.new as Product;

              try {
                let status: "normal" | "near_expiration" | "expired" = "normal";
                let daysUntilExpiration = 0;

                if (newProduct.data_de_validade_do_produto) {
                  daysUntilExpiration = calculateDaysUntilExpiration(
                    newProduct.data_de_validade_do_produto
                  );

                  if (daysUntilExpiration < 0) {
                    status = "expired";
                  } else if (daysUntilExpiration <= alertDays) {
                    status = "near_expiration";
                  }
                }

                const existingProductIndex = currentProducts.findIndex(
                  (p) => p.id === newProduct.id
                );

                if (existingProductIndex >= 0) {
                  console.log(
                    `Produto ID ${newProduct.id} já existe no estado, atualizando`
                  );
                  const newProductWithStatus: ProductWithStatus = {
                    ...newProduct,
                    status,
                    daysUntilExpiration,
                  };

                  updatedProducts[existingProductIndex] = newProductWithStatus;
                } else {
                  console.log(
                    `Adicionando novo produto ID ${newProduct.id} ao estado`
                  );
                  const newProductWithStatus: ProductWithStatus = {
                    ...newProduct,
                    status,
                    daysUntilExpiration,
                  };

                  updatedProducts = [newProductWithStatus, ...currentProducts];
                }

                toast.success(
                  `Novo produto adicionado: ${newProduct.nome_do_produto}`
                );
              } catch (error) {
                console.error("Erro ao processar novo produto:", error);
                updatedProducts = [
                  { ...newProduct, status: "normal" as const },
                  ...currentProducts,
                ];
              }
              break;

            case "UPDATE":
              const updatedProduct = payload.new as Product;
              const { alertDays: currentAlertDays } = get();

              try {
                let status: "normal" | "near_expiration" | "expired" = "normal";
                let daysUntilExpiration = 0;

                if (updatedProduct.data_de_validade_do_produto) {
                  daysUntilExpiration = calculateDaysUntilExpiration(
                    updatedProduct.data_de_validade_do_produto
                  );

                  if (daysUntilExpiration < 0) {
                    status = "expired";
                  } else if (daysUntilExpiration <= currentAlertDays) {
                    status = "near_expiration";
                  }
                }

                const updatedProductWithStatus: ProductWithStatus = {
                  ...updatedProduct,
                  status,
                  daysUntilExpiration,
                };

                const existingProductIndex = currentProducts.findIndex(
                  (p) => p.id === updatedProduct.id
                );

                if (existingProductIndex >= 0) {
                  console.log(
                    `Atualizando produto ID ${updatedProduct.id} no estado`
                  );
                  updatedProducts[existingProductIndex] =
                    updatedProductWithStatus;
                } else {
                  console.log(
                    `Produto ID ${updatedProduct.id} não encontrado, adicionando ao estado`
                  );
                  updatedProducts = [
                    updatedProductWithStatus,
                    ...currentProducts,
                  ];
                }

                toast.success(
                  `Produto atualizado: ${updatedProduct.nome_do_produto}`
                );
              } catch (error) {
                console.error(
                  "Erro ao processar atualização do produto:",
                  error
                );
                updatedProducts = currentProducts.map((p) =>
                  p.id === updatedProduct.id
                    ? { ...updatedProduct, status: p.status }
                    : p
                );
              }
              break;

            case "DELETE":
              const productToDelete = payload.old as Product;
              if (
                productToDelete &&
                typeof productToDelete === "object" &&
                "id" in productToDelete
              ) {
                const productId = productToDelete.id;
                const deletedProduct = currentProducts.find(
                  (p) => p.id === productId
                );

                if (deletedProduct) {
                  console.log(`Removendo produto ID ${productId} do estado`);
                  updatedProducts = currentProducts.filter(
                    (p) => p.id !== productId
                  );

                  toast.success(
                    `Produto removido: ${deletedProduct.nome_do_produto}`
                  );
                } else {
                  console.log(
                    `Produto ID ${productId} não encontrado no estado para remoção`
                  );
                }
              } else {
                console.error(
                  "Formato inválido para payload.old na operação DELETE"
                );
              }
              break;
          }

          set({
            products: updatedProducts,
            forceUpdateTimestamp: Date.now(),
          });

          get().updateProductStatus();

          listeners.forEach((listener) => listener());
        }
      )
      .subscribe((status) => {
        console.log("Status da inscrição Realtime:", status);
      });

    fetchInitialProducts();

    return () => {
      console.log("Limpando canal Realtime e listeners");
      if (realtimeChannel) {
        const supabase = createClient();
        supabase.removeChannel(realtimeChannel);
        realtimeChannel = null;
      }
      listeners = [];
    };
  },

  setProducts: (products) => {
    const { alertDays } = get();

    const productsWithStatus = products.map((product) => {
      try {
        if (!product.nome_do_produto || !product.data_de_validade_do_produto) {
          return { ...product, status: "normal" as const };
        }

        const daysUntilExpiration = calculateDaysUntilExpiration(
          product.data_de_validade_do_produto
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
      forceUpdateTimestamp: Date.now(),
    });

    const silentUpdate = () => {
      const { products, alertDays } = get();

      const notifications = products.reduce<{
        nearExpiration: ProductWithStatus[];
        expired: ProductWithStatus[];
      }>(
        (acc, product) => {
          const daysUntilExpiration = calculateDaysUntilExpiration(
            product.data_de_validade_do_produto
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
          product.data_de_validade_do_produto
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

  syncProductsFromDB: async () => {
    try {
      set({ isLoading: true });
      console.log("Sincronizando produtos do banco de dados...");

      const supabase = createClient();
      const { data, error } = await supabase
        .from("produtos")
        .select("*")
        .order("id", { ascending: false });

      if (error) throw error;

      if (data && data.length > 0) {
        console.log(`Sincronização encontrou ${data.length} produtos`);
        get().setProducts(data);
        toast.success(`Sincronizados ${data.length} produtos com sucesso`, {
          position: "top-right",
        });
      } else {
        console.log("Nenhum produto encontrado durante a sincronização");
        toast.success("Nenhum produto encontrado para sincronizar", {
          position: "top-right",
        });

        set({
          products: [],
          forceUpdateTimestamp: Date.now(),
        });

        listeners.forEach((listener) => listener());
      }
    } catch (error) {
      console.error("Erro ao sincronizar produtos:", error);
      toast.error("Erro ao sincronizar produtos");
    } finally {
      set({ isLoading: false });
    }
  },
}));

export const subscribeToProductChanges = (
  callback: () => void
): (() => void) => {
  listeners.push(callback);

  const unsubscribe = useProductStore.subscribe((state, prevState) => {
    if (
      state.forceUpdateTimestamp !== prevState.forceUpdateTimestamp ||
      state.products !== prevState.products
    ) {
      callback();
    }
  });

  return () => {
    listeners = listeners.filter((listener) => listener !== callback);
    unsubscribe();
  };
};

export { realtimeChannel };
export type { ProductWithStatus };
