"use client";

import { useEffect } from "react";
import { UseFormReturn } from "react-hook-form";
import { LuSearch, LuLoader, LuCircle } from "react-icons/lu";
import { FaCheckCircle } from "react-icons/fa";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useProductSearch } from "../hooks/useProductSearch";
import { formatEAN } from "../utils/eanValidator";
import { ProductFormData } from "../utils/productFormSchema";

interface ProductSearchProps {
  form: UseFormReturn<ProductFormData>;
  onProductFound: (product: {
    nome_do_produto: string;
    peso_do_produto: number;
  }) => void;
}

export function ProductSearch({ form, onProductFound }: ProductSearchProps) {
  const { searchResult, isLoading, searchByEan } = useProductSearch();
  const eanValue = form.watch("ean");
  const isValidEan = eanValue && /^\d{13}$/.test(eanValue);

  useEffect(() => {
    if (eanValue) {
      const cleanEan = formatEAN(eanValue);
      if (cleanEan !== eanValue) {
        form.setValue("ean", cleanEan);
      }
      searchByEan(cleanEan);
    }
  }, [eanValue, searchByEan, form]);

  useEffect(() => {
    if (searchResult) {
      onProductFound(searchResult);
    }
  }, [searchResult, onProductFound]);

  const getStatusIcon = () => {
    if (isLoading) {
      return <LuLoader className="h-4 w-4 animate-spin text-blue-500" />;
    }
    if (eanValue && isValidEan) {
      if (searchResult) {
        return <FaCheckCircle className="h-4 w-4 text-green-500" />;
      } else {
        return <LuCircle className="h-4 w-4 text-orange-500" />;
      }
    }
    return <LuSearch className="h-4 w-4 text-gray-400" />;
  };

  const getStatusMessage = () => {
    if (isLoading) return "Buscando produto...";
    if (eanValue && isValidEan) {
      if (searchResult) {
        return "Produto encontrado! Dados preenchidos automaticamente.";
      } else {
        return "EAN válido, mas produto não encontrado. Você pode cadastrar um novo produto.";
      }
    }
    if (eanValue && !isValidEan) {
      return "EAN deve ter exatamente 13 dígitos numéricos.";
    }
    return "Digite o EAN para buscar um produto existente.";
  };

  const getStatusVariant = () => {
    if (isLoading) return "default";
    if (eanValue && isValidEan) {
      if (searchResult) return "success";
      else return "warning";
    }
    if (eanValue && !isValidEan) return "destructive";
    return "default";
  };

  return (
    <div className="space-y-3">
      <div className="space-y-2">
        <Label htmlFor="ean">Código EAN (13 dígitos)</Label>
        <div className="relative">
          <Input
            {...form.register("ean")}
            id="ean"
            placeholder="Digite ou escaneie o código EAN"
            maxLength={13}
            className="pr-10"
          />
          <div className="absolute inset-y-0 right-0 flex items-center pr-3">
            {getStatusIcon()}
          </div>
        </div>
        {form.formState.errors.ean && (
          <p className="text-sm text-red-500">
            {form.formState.errors.ean.message}
          </p>
        )}
      </div>

      {eanValue && (
        <div className="flex items-center gap-2">
          <Badge variant={getStatusVariant()}>{getStatusMessage()}</Badge>
        </div>
      )}

      {searchResult && (
        <div className="rounded-lg bg-green-50 p-3 border border-green-200">
          <h4 className="font-medium text-green-800 mb-1">
            Produto Encontrado:
          </h4>
          <p className="text-sm text-green-700">
            <strong>Nome:</strong> {searchResult.nome_do_produto}
          </p>
          <p className="text-sm text-green-700">
            <strong>Peso:</strong> {searchResult.peso_do_produto}kg
          </p>
        </div>
      )}
    </div>
  );
}
