"use server";

import { createClient } from "@/app/lib/supabase/server";
import {
  productFormSchema,
  type ProductFormData,
} from "../utils/productFormSchema";
import { CreateProductResponse } from "../types/forms";
// import { generateMercadoReference } from "../utils/mercadoUtils"; // TEMPORÁRIO: comentado

export async function createProduct(
  formData: ProductFormData
): Promise<CreateProductResponse> {
  try {
    const validatedData = productFormSchema.parse(formData);

    const supabase = await createClient();

    const { data: userData, error: userError } = await supabase.auth.getUser();

    if (userError || !userData.user) {
      return {
        success: false,
        message: "Usuário não autenticado",
        error: "UNAUTHORIZED",
      };
    }

    // TEMPORÁRIO: usar valor fixo para mercado_reference
    const mercadoReference = 843377551;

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
        produto_ean: validatedData.ean,
        data_de_validade_do_produto: validatedData.data_de_validade_do_produto,
        lote_do_produto: validatedData.lote_do_produto,
        quantidade_em_estoque: validatedData.quantidade_em_estoque,
        data_de_cadastro: new Date().toISOString(),
        mercado_reference: mercadoReference,
      })
      .select("id, produto_ean, lote_do_produto, quantidade_em_estoque")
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
        lote_do_produto: data.lote_do_produto,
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
