"use client";

import { useState, useEffect, useCallback } from "react";
import { useSupabase } from "@/providers/SupabaseProvider";
import { subscribeToProductsLogs } from "../actions/productsLogsClient";
import { ProductLog } from "../types/productLogs";

export function useRealtimeProductLogs(initialLogs: ProductLog[]) {
  const supabase = useSupabase();
  const [realtimeLogs, setRealtimeLogs] = useState<ProductLog[]>(initialLogs);
  const [isRealtimeConnected, setIsRealtimeConnected] = useState(false);

  // A função refetch agora é apenas para re-sincronizar o estado, se necessário,
  // mas a busca inicial foi removida. Uma recarga de página é a forma principal de refetch.
  const refetch = () => {
    // Idealmente, isso poderia chamar uma Server Action para buscar os dados novamente,
    // mas por enquanto, manteremos simples, pois a busca principal está no servidor.
    // window.location.reload(); // Opção mais simples
    console.log("Refetch solicitado, mas a busca inicial agora é no servidor.");
  };

  useEffect(() => {
    console.log("Configurando canal Realtime para produtos_logs...");

    const subscription = subscribeToProductsLogs(supabase, (payload) => {
      setIsRealtimeConnected(true);
      console.log("Atualização em tempo real recebida:", payload);

      // Atualizar o estado com base no tipo de evento
      setRealtimeLogs((prevLogs) => {
        const updatedLogs = [...prevLogs];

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
            if (payload.old) {
              return updatedLogs.filter((log) => log.id !== payload.old!.id);
            }
            return updatedLogs;

          default:
            return updatedLogs;
        }
      });
    });

    // Limpeza ao desmontar
    return () => {
      subscription.unsubscribe();
    };
  }, [supabase]);

  return {
    logs: realtimeLogs,
    isRealtimeConnected,
    refetch,
  };
}
