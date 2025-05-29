"use server";

import { createClient } from "@/app/lib/supabase/server";
import { ProductSearchResult } from "../types/forms";

export async function searchProductByEAN(
  ean: string
): Promise<ProductSearchResult | null> {
  try {
    console.log("Buscando produto por EAN:", ean);

    const supabase = await createClient();

    // Verificar se o usuário está autenticado
    const { data: userData, error: userError } = await supabase.auth.getUser();

    if (userError || !userData.user) {
      console.error("Usuário não autenticado:", userError);
      throw new Error("Usuário não autenticado");
    }

    console.log("Usuário autenticado, buscando na tabela produtos_info...");

    // Buscar informações básicas do produto na tabela produtos_info
    const { data, error } = await supabase
      .from("produtos_info")
      .select("ean, nome_do_produto, peso_do_produto")
      .eq("ean", ean)
      .single();

    if (error) {
      console.error("Erro na busca do produto:", error);

      if (error.code === "PGRST116") {
        // Produto não encontrado na base de dados
        console.log("Produto não encontrado para EAN:", ean);
        return null;
      }
      throw error;
    }

    console.log("Produto encontrado:", data);
    return data;
  } catch (error) {
    console.error("Erro ao buscar produto por EAN:", error);
    return null;
  }
}
