"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { toast } from "react-hot-toast";
import { productFormSchema, type ProductFormData } from "../utils/productFormSchema";
import { createProduct } from "../actions/createProduct";

export function useProductForm() {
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
      if (response.success) {
        toast.success(response.message);
        form.reset();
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

  const fillFromSearch = (productData: { nome_do_produto: string; peso_do_produto: number }) => {
    form.setValue("nome_do_produto", productData.nome_do_produto);
    form.setValue("peso_do_produto", productData.peso_do_produto);
  };

  const fillFromScan = (ean: string) => {
    form.setValue("ean", ean);
  };

  return {
    form,
    onSubmit,
    fillFromSearch,
    fillFromScan,
    isSubmitting: createProductMutation.isPending,
    submitError: createProductMutation.error,
  };
}
