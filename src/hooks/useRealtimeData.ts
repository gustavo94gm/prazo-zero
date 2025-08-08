"use client";

import { useState, useEffect, useRef } from "react";
import { useWebSocket } from "@/providers/WebSocketProvider";
import { databaseClient } from "@/lib/database-client";
import { logAction } from "@/app/actions/logAction";
import { mapProductFromDatabase } from "@/utils/productMapper";
import type { Product } from "@/types/product";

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
    const fetchProductWithInfo = async (productId: number) => {
      try {
        const response = await databaseClient.getProductById(productId);
        if (response.success && response.data) {
          return mapProductFromDatabase(response.data as any);
        }
        return null;
      } catch (error) {
        console.error("Erro ao buscar produto com informações:", error);
        return null;
      }
    };

    // Callback para processar mudanças em produtos
    const handleProductChange = async (message: any) => {
      const { event, data: newData, old_data: oldData } = message;

      setData((current) => {
        let updated = [...current];

        if (event === "INSERT" && newData) {
          // Para INSERT, buscar dados completos
          fetchProductWithInfo(newData.id).then((fullProduct) => {
            if (fullProduct) {
              setData((current) => {
                const productWithId = fullProduct as any;
                const exists = current.find((item) => item.id === productWithId.id);
                if (!exists) {
                  return [...current, productWithId as Product];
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
                  const productWithId = fullProduct as any;
                  return item.id === productWithId.id ? (productWithId as Product) : item;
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
    subscribe("produtos", ["INSERT", "UPDATE", "DELETE"], handleProductChange);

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
          const normalizedProducts = productsArray.map((product: any) => mapProductFromDatabase(product));

          setData((normalizedProducts as Product[]) || []);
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
