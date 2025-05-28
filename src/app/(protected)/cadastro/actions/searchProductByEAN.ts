"use server";

import { createClient } from "@/app/lib/supabase/server";
import { ProductSearchResult } from "../types/forms";
import { generateMercadoReference } from "../utils/mercadoUtils";

export async function searchProductByEAN(
  ean: string
): Promise<ProductSearchResult | null> {
  try {
    const supabase = await createClient();

    const { data: userData, error: userError } = await supabase.auth.getUser();

    if (userError || !userData.user) {
      return null;
    }

    const mercadoReference = generateMercadoReference(userData.user.id);

    const { data, error } = await supabase
      .from("produtos")
      .select("nome_do_produto, peso_do_produto, ean")
      .eq("ean", ean)
      .eq("mercado_reference", mercadoReference)
      .single();

    if (error) {
      if (error.code === "PGRST116") {
        return null;
      }
      throw error;
    }

    return data;
  } catch (error) {
    console.error("Erro ao buscar produto por EAN:", error);
    return null;
  }
}
