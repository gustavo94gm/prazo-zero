import { create } from "zustand";
import { createClient } from "@/app/lib/supabase/client";
import { calculateDaysUntilExpiration } from "@/utils/dateUtils";
import { mapProductFromDatabase } from "@/utils/productMapper";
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
  setProducts: (products: Product[]) => void;
  updateProductStatus: () => void;
  setAlertDays: (days: number) => void;
  initializeRealtimeSubscription: () => () => void;
  isLoading: boolean;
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
          .select(
            `
            *,
            produtos_info (
              ean,
              nome_do_produto,
              peso_do_produto
            )
          `
          )
          .order("id", { ascending: false });

        if (error) throw error;

        if (products) {
          // Normalizar os dados para manter compatibilidade
          const normalizedProducts = products.map(mapProductFromDatabase);

          console.log(
            `Carregados ${normalizedProducts.length} produtos iniciais do banco de dados`
          );
          get().setProducts(normalizedProducts as unknown as Product[]);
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

    const fetchProductWithInfo = async (productId: number) => {
      const { data: product, error } = await supabase
        .from("produtos")
        .select(
          `
          *,
          produtos_info (
            ean,
            nome_do_produto,
            peso_do_produto
          )
        `
        )
        .eq("id", productId)
        .single();

      if (error) {
        console.error("Erro ao buscar produto com informações:", error);
        return null;
      }

      return mapProductFromDatabase(product);
    };

    console.log("Criando novo canal Realtime");
    realtimeChannel = supabase
      .channel("produtos-changes")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "loja",
          table: "produtos",
        },
        async (payload) => {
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
              const rawNewProduct = payload.new as Product;

              // Buscar dados completos com JOIN
              const newProductComplete = await fetchProductWithInfo(
                rawNewProduct.id
              );
              if (!newProductComplete) break;

              const { alertDays } = get();

              try {
                let status: "normal" | "near_expiration" | "expired" = "normal";
                let daysUntilExpiration = 0;

                if (newProductComplete.data_de_validade) {
                  daysUntilExpiration = calculateDaysUntilExpiration(
                    newProductComplete.data_de_validade
                  );

                  if (daysUntilExpiration < 0) {
                    status = "expired";
                  } else if (daysUntilExpiration <= alertDays) {
                    status = "near_expiration";
                  }
                }

                const existingProductIndex = currentProducts.findIndex(
                  (p) => p.id === (newProductComplete as unknown as Product).id
                );

                if (existingProductIndex >= 0) {
                  console.log(
                    `Produto ID ${(newProductComplete as unknown as Product).id} já existe no estado, atualizando`
                  );
                  const newProductWithStatus: ProductWithStatus = {
                    ...newProductComplete,
                    status,
                    daysUntilExpiration,
                  } as unknown as ProductWithStatus;

                  updatedProducts[existingProductIndex] = newProductWithStatus;
                } else {
                  console.log(
                    `Adicionando novo produto ID ${(newProductComplete as unknown as Product).id} ao estado`
                  );
                  const newProductWithStatus: ProductWithStatus = {
                    ...newProductComplete,
                    status,
                    daysUntilExpiration,
                  } as unknown as ProductWithStatus;

                  updatedProducts = [newProductWithStatus, ...currentProducts];
                }

                toast.success(
                  `Novo produto adicionado: ${newProductComplete.nome_do_produto}`
                );
              } catch (error) {
                console.error("Erro ao processar novo produto:", error);
                updatedProducts = [
                  {
                    ...newProductComplete,
                    status: "normal" as const,
                  } as unknown as ProductWithStatus,
                  ...currentProducts,
                ];
              }
              break;

            case "UPDATE":
              const rawUpdatedProduct = payload.new as Product;

              // Buscar dados completos com JOIN
              const updatedProductComplete = await fetchProductWithInfo(
                rawUpdatedProduct.id
              );
              if (!updatedProductComplete) break;

              const { alertDays: currentAlertDays } = get();

              try {
                let status: "normal" | "near_expiration" | "expired" = "normal";
                let daysUntilExpiration = 0;

                if (updatedProductComplete.data_de_validade) {
                  daysUntilExpiration = calculateDaysUntilExpiration(
                    updatedProductComplete.data_de_validade
                  );

                  if (daysUntilExpiration < 0) {
                    status = "expired";
                  } else if (daysUntilExpiration <= currentAlertDays) {
                    status = "near_expiration";
                  }
                }

                const updatedProductWithStatus: ProductWithStatus = {
                  ...updatedProductComplete,
                  status,
                  daysUntilExpiration,
                } as unknown as ProductWithStatus;

                const existingProductIndex = currentProducts.findIndex(
                  (p) =>
                    p.id === (updatedProductComplete as unknown as Product).id
                );

                if (existingProductIndex >= 0) {
                  console.log(
                    `Atualizando produto ID ${(updatedProductComplete as unknown as Product).id} no estado`
                  );
                  updatedProducts[existingProductIndex] =
                    updatedProductWithStatus;
                } else {
                  console.log(
                    `Produto ID ${(updatedProductComplete as unknown as Product).id} não encontrado, adicionando ao estado`
                  );
                  updatedProducts = [
                    updatedProductWithStatus,
                    ...currentProducts,
                  ];
                }

                toast.success(
                  `Produto atualizado: ${updatedProductComplete.nome_do_produto}`
                );
              } catch (error) {
                console.error(
                  "Erro ao processar atualização do produto:",
                  error
                );
                updatedProducts = currentProducts.map((p) =>
                  p.id === (updatedProductComplete as unknown as Product).id
                    ? ({
                        ...updatedProductComplete,
                        status: p.status,
                      } as unknown as ProductWithStatus)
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
