"use server";

import { createClient } from "@/app/lib/supabase/server";

export async function getOrCreateDefaultMarket() {
  try {
    const supabase = await createClient();

    // Primeiro, tenta buscar um mercado padrão
    const { data: market, error: searchError } = await supabase
      .from("mercados")
      .select("id")
      .eq("reference", 1)
      .single();

    if (searchError && searchError.code !== "PGRST116") {
      console.error("Erro ao buscar mercado:", searchError);
      throw searchError;
    }

    // Se o mercado existe, retorna o ID
    if (market) {
      return market.id;
    }

    // Se não existe, cria um mercado padrão
    const { data: newMarket, error: createError } = await supabase
      .from("mercados")
      .insert({
        reference: 1,
        nome: "Mercado Padrão",
      })
      .select("id")
      .single();

    if (createError) {
      console.error("Erro ao criar mercado padrão:", createError);
      throw createError;
    }

    return newMarket.id;
  } catch (error) {
    console.error("Erro ao obter/criar mercado padrão:", error);
    throw error;
  }
}
