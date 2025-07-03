"use server";

import { createClient } from "@/app/lib/supabase/server";
import {
  productFormSchema,
  type ProductFormData,
} from "../utils/productFormSchema";
import { CreateProductResponse } from "../types/forms";
import { getCurrentUser } from "./getCurrentUser";
import { getOrCreateDefaultMarket } from "./getMarket";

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

    const supabase = await createClient();

    // Obter ou criar mercado padrão
    const mercadoId = await getOrCreateDefaultMarket();

    // Verificar se as informações básicas do produto existem na produtos_info
    const { data: productInfo } = await supabase
      .from("produtos_info")
      .select("ean")
      .eq("ean", validatedData.ean)
      .single();

    // Se não existe na produtos_info, criar primeiro
    if (!productInfo) {
      const { error: productInfoError } = await supabase
        .from("produtos_info")
        .insert({
          ean: validatedData.ean,
          nome_do_produto: validatedData.nome_do_produto,
          peso_do_produto: validatedData.peso_do_produto,
        });

      if (productInfoError) {
        console.error("Erro ao criar produto_info:", productInfoError);
        return {
          success: false,
          message: "Erro ao salvar informações básicas do produto",
          error: "SERVER_ERROR",
        };
      }
    }

    // Agora criar o registro específico do mercado na tabela produtos
    const { data, error } = await supabase
      .from("produtos")
      .insert({
        mercado_id: mercadoId,
        produto_ean: validatedData.ean,
        data_de_validade: validatedData.data_de_validade,
        lote: validatedData.lote,
        quantidade_em_estoque: validatedData.quantidade_em_estoque,
      })
      .select("id, produto_ean, lote, quantidade_em_estoque")
      .single();

    if (error) {
      console.error("Erro ao criar produto:", error);
      return {
        success: false,
        message: "Erro interno do servidor",
        error: "SERVER_ERROR",
      };
    }

    return {
      success: true,
      message: "Produto cadastrado com sucesso!",
      data: {
        id: data.id,
        produto_ean: data.produto_ean,
        lote: data.lote,
        nome_do_produto: validatedData.nome_do_produto,
        quantidade_em_estoque: data.quantidade_em_estoque,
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
