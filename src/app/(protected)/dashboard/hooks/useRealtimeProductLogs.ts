"use client";

import { useState, useEffect, useCallback } from "react";
import { useSupabase } from "@/providers/SupabaseProvider";
import { subscribeToProductsLogs } from "../ations/productsLogsClient";
import { ProductLog } from "../types/productLogs";

export function useRealtimeProductLogs() {
  const supabase = useSupabase();
  const [realtimeLogs, setRealtimeLogs] = useState<ProductLog[]>([]);
  const [isRealtimeConnected, setIsRealtimeConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  // Função para buscar logs diretamente do Supabase (client-side)
  const fetchLogs = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      console.log("Buscando logs do Supabase...");
      const { data: produtos_logs, error } = await supabase
        .from("produtos_logs")
        .select("*")
        .order("criado_em", { ascending: false });

      if (error) {
        console.error("Erro ao buscar logs de produtos:", error);
        setError(new Error(error.message));
        return;
      }

      console.log(`${produtos_logs?.length || 0} logs encontrados`);
      setRealtimeLogs(produtos_logs as ProductLog[]);
    } catch (err) {
      console.error("Erro inesperado ao buscar logs:", err);
      setError(err instanceof Error ? err : new Error("Erro desconhecido"));
    } finally {
      setIsLoading(false);
    }
  }, [supabase]);

  // Buscar dados iniciais
  useEffect(() => {
    console.log("Iniciando busca inicial de logs...");
    fetchLogs();
  }, [fetchLogs]); // Configurar inscrição em tempo real
  useEffect(() => {
    console.log("Configurando canal Realtime para produtos_logs...");

    const { unsubscribe } = subscribeToProductsLogs(supabase, (payload) => {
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
      unsubscribe();
    };
  }, [supabase]);

  return {
    logs: realtimeLogs,
    isLoading,
    error: error?.message,
    isRealtimeConnected,
    refetch: fetchLogs,
  };
}
