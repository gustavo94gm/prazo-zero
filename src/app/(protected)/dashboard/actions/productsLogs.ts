"use server";

import { ProductLog } from "../types/productLogs";

export async function getProductsLogs(): Promise<ProductLog[]> {
  try {
    // Assumindo que o database service terá um endpoint para logs
    // Se não existir ainda, será necessário implementá-lo
    const response = await fetch(`${process.env.DATABASE_SERVICE_URL || 'http://localhost:3002'}/api/products/logs`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      console.error("Erro ao buscar logs de produtos:", response.statusText);
      return [];
    }

    const { success, data } = await response.json();
    
    if (!success) {
      console.error("Erro na resposta da API de logs");
      return [];
    }

    return (data as ProductLog[]) || [];
  } catch (error) {
    console.error("Erro ao buscar logs de produtos:", error);
    return [];
  }
}
