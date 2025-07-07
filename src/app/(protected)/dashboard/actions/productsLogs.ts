"use server";

import { createClient } from "@/app/lib/supabase/server";
import { ProductLog } from "../types/productLogs";

export async function getProductsLogs(): Promise<ProductLog[]> {
  const supabase = await createClient();

  const { data: produtos_logs, error } = await supabase
    .from("produtos_logs")
    .select("*")
    .order("criado_em", { ascending: false });

  if (error) {
    console.error("Erro ao buscar logs de produtos:", error);
    // No Server Component, é melhor lançar o erro para que o Next.js o capture
    // ou retornar um array vazio se for um erro "aceitável" (ex: tabela vazia).
    // Por simplicidade, retornaremos um array vazio e logaremos o erro.
    return [];
  }

  return (produtos_logs as ProductLog[]) || [];
}

// A função de inscrição em tempo real (subscribe) deve permanecer no lado do cliente,
// então o `productsLogsClient.ts` está correto.
