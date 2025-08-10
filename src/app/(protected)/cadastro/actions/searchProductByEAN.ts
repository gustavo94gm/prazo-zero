"use server";

import { databaseClient } from "@/lib/database-client";
import { ProductSearchResult } from "../types/forms";
import { getCurrentUser } from "./getCurrentUser";
import { ProductData } from "@/types/database";

export async function searchProductByEAN(
  ean: string
): Promise<ProductSearchResult | null> {
  try {
    console.log("Buscando produto por EAN:", ean);

    // Verificar se o usuário está autenticado usando Better Auth
    const user = await getCurrentUser();
    if (!user) {
      console.error("Usuário não autenticado");
      throw new Error("Usuário não autenticado");
    }

    console.log("Usuário autenticado, buscando via database service...");

    // Buscar produtos pelo EAN usando o database service
    const response = await databaseClient.getProductsByEan(ean);

    if (!response.success) {
      console.error("Erro na busca do produto:", response.error);
      return null;
    }

    // Se não encontrou produtos, retornar null
    if (!response.data || (Array.isArray(response.data) && response.data.length === 0)) {
      console.log("Produto não encontrado para EAN:", ean);
      return null;
    }

    // Se é um array, pegar o primeiro produto, senão usar o próprio data
    const productData = Array.isArray(response.data) ? response.data[0] as ProductData : response.data as ProductData;
    
    console.log("Produto encontrado:", productData);
    
    // Mapear para o formato esperado
    return {
      ean: productData.ean || productData.produto_ean,
      nome_do_produto: productData.nome_do_produto || '',
      peso_do_produto: parseFloat(productData.peso_do_produto || '0'),
    };
  } catch (error) {
    console.error("Erro ao buscar produto por EAN:", error);
    return null;
  }
}
