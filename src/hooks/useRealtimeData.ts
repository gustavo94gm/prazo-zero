"use client";

import { useState, useEffect, useRef } from "react";
import { useWebSocket } from "@/providers/WebSocketProvider";
import { databaseClient } from "@/lib/database-client";
import { logAction } from "@/app/actions/logAction";
import { mapProductFromDatabase } from "@/utils/productMapper";
import type { Product } from "@/types/product";
import type { ProductChangeWebSocketMessage } from "@/types/websocket";

export function useRealtimeData() {
  const { isConnected, subscribe, unsubscribe } = useWebSocket();
  const [data, setData] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // flags para limitar chamadas de logAction
  const hasLoggedRealtime = useRef(false);
  const hasLoggedUnsubscribe = useRef(false);

  useEffect(() => {
    if (!isConnected) return;

    // Função para buscar produto completo via API do database service
    const fetchProductWithInfo = async (productId: number): Promise<Product | null> => {
      try {
        const response = await databaseClient.getProductById(productId);
        if (response.success && response.data) {
          const mappedProduct = mapProductFromDatabase(response.data as Record<string, unknown>);
          return mappedProduct as Product;
        }
        return null;
      } catch (error) {
        console.error("Erro ao buscar produto com informações:", error);
        return null;
      }
    };

    // Callback para processar mudanças em produtos
    const handleProductChange = async (message: ProductChangeWebSocketMessage) => {
      const { event, data: newData, old_data: oldData } = message;

      setData((current) => {
        let updated = [...current];

        if (event === "INSERT" && newData) {
          // Para INSERT, buscar dados completos
          fetchProductWithInfo(newData.id).then((fullProduct) => {
            if (fullProduct) {
              setData((current) => {
                const exists = current.find((item) => item.id === fullProduct.id);
                if (!exists) {
                  return [...current, fullProduct];
                }
                return current;
              });
            }
          });
        }

        if (event === "UPDATE" && newData) {
          // Para UPDATE, buscar dados completos
          fetchProductWithInfo(newData.id).then((fullProduct) => {
            if (fullProduct) {
              setData((current) =>
                current.map((item) => {
                  return item.id === fullProduct.id ? fullProduct : item;
                })
              );
            }
          });
        }

        if (event === "DELETE" && oldData) {
          updated = updated.filter((item) => item.id !== oldData.id);
          return updated;
        }

        return updated;
      });

      if (!hasLoggedRealtime.current) {
        logAction("realtime_update", {
          event,
          record: newData,
          oldRecord: oldData,
        });
        hasLoggedRealtime.current = true;
      }
    };

    // Inscrever-se em mudanças de produtos
    subscribe("produtos", ["INSERT", "UPDATE", "DELETE"], (message) => {
      handleProductChange(message as ProductChangeWebSocketMessage);
    });

    return () => {
      unsubscribe("produtos");
      if (!hasLoggedUnsubscribe.current) {
        logAction("unsubscribe", {});
        hasLoggedUnsubscribe.current = true;
      }
    };
  }, [isConnected, subscribe, unsubscribe]);

  useEffect(() => {
    // Fetch initial products data
    const fetchInitialData = async () => {
      try {
        const response = await databaseClient.getAllProducts();
        
        if (response.success && response.data) {
          // Normalizar os dados para manter compatibilidade
          const productsArray = Array.isArray(response.data) ? response.data : [response.data];
          const normalizedProducts = productsArray.map((product: Record<string, unknown>) => {
            const mappedProduct = mapProductFromDatabase(product);
            return mappedProduct as Product;
          });

          setData(normalizedProducts || []);
          logAction("fetch", { count: normalizedProducts?.length || 0 });
        } else {
          console.error("Error fetching initial products:", response.error);
        }
      } catch (error) {
        console.error("Error fetching initial products:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchInitialData();
  }, []);

  return { data, isLoading };
}
