"use client";

import { SupabaseClient } from "@supabase/supabase-js";
import { ProductLog } from "../types/productLogs";

export type ProductsLogsRealtimeHandler = (payload: {
  new: ProductLog;
  old: ProductLog | null;
  eventType: "INSERT" | "UPDATE" | "DELETE";
}) => void;

export function subscribeToProductsLogs(
  supabase: SupabaseClient,
  callback: ProductsLogsRealtimeHandler
) {
  console.log("Iniciando assinatura Realtime na tabela produtos_logs");

  const channel = supabase
    .channel("produtos-logs-channel")
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "produtos_logs" },
      (payload) => {
        console.log(
          "Evento Realtime recebido na tabela produtos_logs:",
          payload.eventType
        );
        callback({
          new: payload.new as ProductLog,
          old: payload.old as ProductLog | null,
          eventType: payload.eventType as "INSERT" | "UPDATE" | "DELETE",
        });
      }
    )
    .subscribe();

  return {
    channel,
    unsubscribe: () => {
      supabase.removeChannel(channel);
    },
  };
}
