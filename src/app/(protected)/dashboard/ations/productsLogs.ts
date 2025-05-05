"use server";

import { createClient } from "@/app/lib/supabase/server";

export interface ProductLog {
  id: number;
  produto_id: number;
  operacao: string;
  dados_antigos: {
    id: number;
    ean: string;
    lote_do_produto: string;
    nome_do_produto: string;
    peso_do_produto: number;
    data_de_cadastro: string;
    mercado_reference: number;
    quantidade_em_estoque: number;
    data_de_validade_do_produto: string;
  };
  dados_novos: {
    id: number;
    ean: string;
    lote_do_produto: string;
    nome_do_produto: string;
    peso_do_produto: number;
    data_de_cadastro: string;
    mercado_reference: number;
    quantidade_em_estoque: number;
    data_de_validade_do_produto: string;
  };
  criado_em: string;
  mercado_reference: number;
}

export async function getProductsLogs() {
  try {
    const supabase = await createClient();

    const { data: produtos_logs, error } = await supabase
      .from("produtos_logs")
      .select("*")
      .order("criado_em", { ascending: false });

    if (error) {
      console.error("Erro ao buscar logs de produtos:", error);
      return {
        success: false,
        error: error.message,
        logs: [],
      };
    }

    return {
      success: true,
      logs: produtos_logs as ProductLog[],
    };
  } catch (error) {
    console.error("Erro inesperado ao buscar logs de produtos:", error);
    return {
      success: false,
      error: "Ocorreu um erro inesperado ao buscar logs de produtos",
      logs: [],
    };
  }
}

// Realtime functions moved to productsLogsClient.ts
