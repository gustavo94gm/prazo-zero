"use client";

import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSupabase } from "@/providers/SupabaseProvider";
import { getProductsLogs } from "../ations/productsLogs";
import { subscribeToProductsLogs } from "../ations/productsLogsClient";
import { ProductLog } from "../types/productLogs";

export function useRealtimeProductLogs() {
  const supabase = useSupabase();
  const [realtimeLogs, setRealtimeLogs] = useState<ProductLog[]>([]);
  const [isRealtimeConnected, setIsRealtimeConnected] = useState(false);

  // Busca inicial via React Query
  const {
    data: initialLogs,
    error: queryError,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["productLogs"],
    queryFn: async () => {
      const result = await getProductsLogs();

      if (!result.success) {
        throw new Error(result.error || "Erro ao buscar logs de produtos");
      }

      return result.logs;
    },
    refetchOnWindowFocus: false,
  });

  // Aplicar dados iniciais ao estado de tempo real
  useEffect(() => {
    if (initialLogs && initialLogs.length > 0) {
      setRealtimeLogs(initialLogs);
    }
  }, [initialLogs]);

  // Configurar inscrição em tempo real
  useEffect(() => {
    const { unsubscribe } = subscribeToProductsLogs(supabase, (payload) => {
      setIsRealtimeConnected(true);
      console.log("Atualização em tempo real recebida:", payload);

      // Atualizar o estado com base no tipo de evento
      setRealtimeLogs((prevLogs) => {
        let updatedLogs = [...prevLogs];

        switch (payload.eventType) {
          case "INSERT":
            // Adicionar o novo log no início (assumindo que está ordenado por data desc)
            return [payload.new, ...updatedLogs];

          case "UPDATE":
            // Atualizar o log existente
            return updatedLogs.map((log) =>
              log.id === payload.new.id ? payload.new : log
            );

          case "DELETE":
            // Remover o log deletado
            return payload.old
              ? updatedLogs.filter((log) => log.id !== payload.old!.id)
              : updatedLogs;

          default:
            return updatedLogs;
        }
      });
    });

    // Limpeza ao desmontar
    return () => {
      unsubscribe();
    };
  }, [supabase]);

  return {
    logs: realtimeLogs.length > 0 ? realtimeLogs : initialLogs || [],
    isLoading,
    error: queryError,
    isRealtimeConnected,
    refetch,
  };
}
