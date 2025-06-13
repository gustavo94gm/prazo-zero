"use client";

import { useState, useCallback } from "react";
import { ProductWithQuantity, LabelGenerationOptions } from "../types/label";
import { generateLabelPrint, generateBulkLabels } from "../utils/printHelpers";
import toast from "react-hot-toast";

export interface UseLabelGenerationReturn {
  generateLabels: (
    products: ProductWithQuantity[],
    options?: LabelGenerationOptions
  ) => void;
  generateSingleProductLabels: (product: ProductWithQuantity) => void;
  isGenerating: boolean;
  error: string | null;
}

export function useLabelGeneration(): UseLabelGenerationReturn {
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generateSingleProductLabels = useCallback(
    (product: ProductWithQuantity) => {
      if (!product.nome_do_produto || !product.lote_do_produto) {
        toast.error("Dados do produto incompletos");
        return;
      }

      const quantity =
        product.labelQuantity || product.quantidade_em_estoque || 1;

      const labelData = {
        lote: product.lote_do_produto,
        quantidade: quantity,
        nomeProduto: product.nome_do_produto,
        ean: product.ean || "",
      };

      generateLabelPrint(labelData);

      // Aguardar um pouco e então limpar seleção se for individual
      setTimeout(() => {
        if (typeof window !== "undefined") {
          const event = new CustomEvent("labelsPrinted", {
            detail: { type: "single" },
          });
          window.dispatchEvent(event);
        }
      }, 1000);
    },
    []
  );

  const generateLabels = useCallback(
    (products: ProductWithQuantity[], options?: LabelGenerationOptions) => {
      if (products.length === 0) {
        toast.error("Nenhum produto selecionado");
        return;
      }

      setIsGenerating(true);
      setError(null);

      try {
        if (products.length === 1) {
          generateSingleProductLabels(products[0]);
        } else {
          generateBulkLabels(products, options);

          // Aguardar um pouco e então limpar seleção para lote
          setTimeout(() => {
            if (typeof window !== "undefined") {
              const event = new CustomEvent("labelsPrinted", {
                detail: { type: "bulk" },
              });
              window.dispatchEvent(event);
            }
          }, 1000);
        }

        toast.success(`Etiquetas geradas para ${products.length} produto(s)`);
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Erro ao gerar etiquetas";
        setError(errorMessage);
        toast.error(errorMessage);
      } finally {
        setIsGenerating(false);
      }
    },
    [generateSingleProductLabels]
  );

  return {
    generateLabels,
    generateSingleProductLabels,
    isGenerating,
    error,
  };
}
