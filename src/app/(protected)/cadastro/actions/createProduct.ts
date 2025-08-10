"use server";

import { databaseClient } from "@/lib/database-client";
import {
  productFormSchema,
  type ProductFormData,
} from "../utils/productFormSchema";
import { CreateProductResponse } from "../types/forms";
import { getCurrentUser } from "./getCurrentUser";
import { getOrCreateDefaultMarket } from "./getMarket";
import { ProductData } from "@/types/database";

export async function createProduct(
  formData: ProductFormData
): Promise<CreateProductResponse> {
  try {
    const validatedData = productFormSchema.parse(formData);

    // Verificar se o usuário está autenticado usando Better Auth
    const user = await getCurrentUser();
    if (!user) {
      return {
        success: false,
        message: "Usuário não autenticado",
        error: "UNAUTHORIZED",
      };
    }

    // Obter ou criar mercado padrão
    const mercadoId = await getOrCreateDefaultMarket();

    // Criar o produto usando o database service
    const response = await databaseClient.createProduct({
      mercado_id: mercadoId,
      produto_ean: validatedData.ean,
      nome_do_produto: validatedData.nome_do_produto,
      peso_do_produto: validatedData.peso_do_produto,
      data_de_validade: validatedData.data_de_validade,
      lote: validatedData.lote,
      quantidade_em_estoque: validatedData.quantidade_em_estoque,
    });

    if (!response.success) {
      console.error("Erro ao criar produto:", response.error);
      return {
        success: false,
        message: response.error || "Erro interno do servidor",
        error: "SERVER_ERROR",
      };
    }

    const productData = response.data as ProductData;

    return {
      success: true,
      message: "Produto cadastrado com sucesso!",
      data: {
        id: productData.id,
        produto_ean: productData.produto_ean,
        lote: productData.lote,
        nome_do_produto: validatedData.nome_do_produto,
        quantidade_em_estoque: productData.quantidade_em_estoque,
      },
    };
  } catch (error: unknown) {
    const errorName = (error as Error)?.name;
    if (errorName === "ZodError") {
      return {
        success: false,
        message: "Dados inválidos",
        error: "VALIDATION_ERROR",
      };
    }

    console.error("Erro inesperado:", error);
    return {
      success: false,
      message: "Erro inesperado",
      error: "UNEXPECTED_ERROR",
    };
  }
}
