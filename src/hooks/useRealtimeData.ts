"use client";

import { useState, useEffect, useRef } from "react";
import { useSupabase } from "@/providers/SupabaseProvider";
import { logAction } from "@/app/actions/logAction";
import type { Product } from "@/types/product";
import type { RealtimePostgresChangesPayload } from "@supabase/supabase-js";

export function useRealtimeData() {
  const supabase = useSupabase();
  const [data, setData] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // flags para limitar chamadas de logAction
  const hasLoggedRealtime = useRef(false);
  const hasLoggedUnsubscribe = useRef(false);

  useEffect(() => {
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

      return {
        ...product,
        nome_do_produto: product.produtos_info?.nome_do_produto || "",
        peso_do_produto: product.produtos_info?.peso_do_produto || 0,
        ean: product.produtos_info?.ean || product.produto_ean,
      };
    };

    const channel = supabase
      .channel("public:produtos")
      .on<RealtimePostgresChangesPayload<Product>>(
        "postgres_changes",
        { event: "*", schema: "public", table: "produtos" },
        async (payload) => {
          const recordNew = payload.new as Product;
          const recordOld = payload.old as Product | undefined;

          setData((current) => {
            let updated = [...current];

            if (payload.eventType === "INSERT" && recordNew) {
              // Para INSERT, buscar dados completos com JOIN
              fetchProductWithInfo(recordNew.id).then((fullProduct) => {
                if (fullProduct) {
                  setData((current) => {
                    const exists = current.find(
                      (item) => item.id === fullProduct.id
                    );
                    if (!exists) {
                      return [...current, fullProduct];
                    }
                    return current;
                  });
                }
              });
            }

            if (payload.eventType === "UPDATE" && recordNew) {
              // Para UPDATE, buscar dados completos com JOIN
              fetchProductWithInfo(recordNew.id).then((fullProduct) => {
                if (fullProduct) {
                  setData((current) =>
                    current.map((item) =>
                      item.id === fullProduct.id ? fullProduct : item
                    )
                  );
                }
              });
            }

            if (payload.eventType === "DELETE" && recordOld) {
              updated = updated.filter((item) => item.id !== recordOld.id);
              return updated;
            }

            return updated;
          });

          if (!hasLoggedRealtime.current) {
            logAction("realtime_update", {
              event: payload.eventType,
              record: recordNew,
              oldRecord: recordOld,
            });
            hasLoggedRealtime.current = true;
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
      if (!hasLoggedUnsubscribe.current) {
        logAction("unsubscribe", {});
        hasLoggedUnsubscribe.current = true;
      }
    };
  }, [supabase]);

  useEffect(() => {
    // Fetch initial products data
    const fetchInitialData = async () => {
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

        // Normalizar os dados para manter compatibilidade
        const normalizedProducts = (products || []).map((product) => ({
          ...product,
          nome_do_produto: product.produtos_info?.nome_do_produto || "",
          peso_do_produto: product.produtos_info?.peso_do_produto || 0,
          ean: product.produtos_info?.ean || product.produto_ean,
        }));

        setData(normalizedProducts || []);
        logAction("fetch", { count: normalizedProducts?.length || 0 });
      } catch (error) {
        console.error("Error fetching initial products:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchInitialData();
  }, [supabase]);

  return { data, isLoading };
}
