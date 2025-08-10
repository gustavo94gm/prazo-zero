"use client";

import { useState, useEffect } from "react";
import { useWebSocket } from "@/providers/WebSocketProvider";
import { ProductLog } from "../types/productLogs";
import type { ProductLogWebSocketMessage } from "@/types/websocket";

export function useRealtimeProductLogs(initialLogs: ProductLog[]) {
  const { isConnected, subscribe, unsubscribe } = useWebSocket();
  const [realtimeLogs, setRealtimeLogs] = useState<ProductLog[]>(initialLogs);

  // A função refetch agora é apenas para re-sincronizar o estado, se necessário,
  // mas a busca inicial foi removida. Uma recarga de página é a forma principal de refetch.
  const refetch = () => {
    // Idealmente, isso poderia chamar uma Server Action para buscar os dados novamente,
    // mas por enquanto, manteremos simples, pois a busca principal está no servidor.
    // window.location.reload(); // Opção mais simples
    console.log("Refetch solicitado, mas a busca inicial agora é no servidor.");
  };

  useEffect(() => {
    console.log("Configurando WebSocket para produtos_logs...");

    // Inscrever-se em mudanças de produtos_logs
    subscribe('produtos_logs', ['INSERT', 'UPDATE', 'DELETE'], (message) => {
      const logMessage = message as ProductLogWebSocketMessage;
      console.log("Atualização em tempo real recebida:", logMessage);

      // Atualizar o estado com base no tipo de evento
      setRealtimeLogs((prevLogs) => {
        const updatedLogs = [...prevLogs];

        switch (logMessage.event) {
          case "INSERT":
            // Adicionar o novo log no início (assumindo que está ordenado por data desc)
            if (logMessage.data) {
              return [logMessage.data as ProductLog, ...updatedLogs];
            }
            return updatedLogs;

          case "UPDATE":
            // Atualizar o log existente
            if (logMessage.data) {
              const updatedData = logMessage.data as ProductLog;
              return updatedLogs.map((log) =>
                log.id === updatedData.id ? updatedData : log
              );
            }
            return updatedLogs;

          case "DELETE":
            // Remover o log deletado
            if (logMessage.old_data) {
              const deletedData = logMessage.old_data as ProductLog;
              return updatedLogs.filter((log) => log.id !== deletedData.id);
            }
            return updatedLogs;

          default:
            return updatedLogs;
        }
      });
    });

    // Limpeza ao desmontar
    return () => {
      unsubscribe('produtos_logs');
    };
  }, [subscribe, unsubscribe]);

  return {
    logs: realtimeLogs,
    isRealtimeConnected: isConnected,
    refetch,
  };
}
