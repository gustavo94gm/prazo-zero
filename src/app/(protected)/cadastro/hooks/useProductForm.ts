"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { toast } from "react-hot-toast";
import {
  productFormSchema,
  type ProductFormData,
} from "../utils/productFormSchema";
import { createProduct } from "../actions/createProduct";

export function useProductForm() {
  const [isFormEnabled, setIsFormEnabled] = useState(false);
  const [searchResult, setSearchResult] = useState<{
    nome_do_produto: string;
    peso_do_produto: number;
  } | null>(null);
  const [showLabelPrinter, setShowLabelPrinter] = useState(false);
  const [labelData, setLabelData] = useState<{
    lote: string;
    quantidade: number;
    nomeProduto: string;
    ean: string;
  } | null>(null);

  const form = useForm<ProductFormData>({
    resolver: zodResolver(productFormSchema),
    defaultValues: {
      nome_do_produto: "",
      data_de_validade_do_produto: "",
      lote_do_produto: "",
      quantidade_em_estoque: 0,
      ean: "",
      peso_do_produto: 0,
    },
  });

  const createProductMutation = useMutation({
    mutationFn: createProduct,
    onSuccess: (response) => {
      if (response.success && response.data) {
        toast.success(response.message);

        // Mostrar modal de impressão de etiquetas
        setLabelData({
          lote: response.data.lote_do_produto,
          quantidade: response.data.quantidade_em_estoque,
          nomeProduto: response.data.nome_do_produto,
          ean: response.data.produto_ean,
        });
        setShowLabelPrinter(true);

        form.reset();
        setIsFormEnabled(false);
        setSearchResult(null);
      } else {
        toast.error(response.message);
      }
    },
    onError: (error) => {
      console.error("Erro na mutação:", error);
      toast.error("Erro inesperado ao cadastrar produto");
    },
  });

  const onSubmit = async (data: ProductFormData) => {
    createProductMutation.mutate(data);
  };

  const handleProductFound = (
    productData: { nome_do_produto: string; peso_do_produto: number } | null
  ) => {
    setSearchResult(productData);

    if (productData) {
      form.setValue("nome_do_produto", productData.nome_do_produto);
      form.setValue("peso_do_produto", productData.peso_do_produto);
    } else {
      form.setValue("nome_do_produto", "");
      form.setValue("peso_do_produto", 0);
    }
  };

  const handleEANValidated = (isValid: boolean) => {
    setIsFormEnabled(isValid);
    if (!isValid) {
      setSearchResult(null);
    }
  };

  const handleLabelPrinterClose = () => {
    setShowLabelPrinter(false);
    setLabelData(null);
  };

  return {
    form,
    onSubmit,
    handleProductFound,
    handleEANValidated,
    handleLabelPrinterClose,
    isSubmitting: createProductMutation.isPending,
    isFormEnabled,
    searchResult,
    showLabelPrinter,
    labelData,
  };
}
