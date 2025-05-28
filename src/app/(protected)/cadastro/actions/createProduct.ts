"use server";

import { createClient } from "@/app/lib/supabase/server";
import {
  productFormSchema,
  type ProductFormData,
} from "../utils/productFormSchema";
import { CreateProductResponse } from "../types/forms";
import { generateMercadoReference } from "../utils/mercadoUtils";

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

    const mercadoReference = generateMercadoReference(userData.user.id);

    const { data, error } = await supabase
      .from("produtos")
      .insert({
        nome_do_produto: validatedData.nome_do_produto,
        data_de_validade_do_produto: validatedData.data_de_validade_do_produto,
        lote_do_produto: validatedData.lote_do_produto,
        quantidade_em_estoque: validatedData.quantidade_em_estoque,
        ean: validatedData.ean,
        peso_do_produto: validatedData.peso_do_produto,
        data_de_cadastro: new Date().toISOString(),
        mercado_reference: mercadoReference,
      })
      .select("id, nome_do_produto")
      .single();

    if (error) {
      if (error.code === "23505") {
        return {
          success: false,
          message: "Produto com este EAN já existe",
          error: "DUPLICATE_EAN",
        };
      }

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
      data,
    };
  } catch (error: any) {
    if (error.name === "ZodError") {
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
