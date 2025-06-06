"use client";

import { useEffect } from "react";
import { UseFormReturn } from "react-hook-form";
import { LuSearch, LuLoader, LuScanBarcode } from "react-icons/lu";
import { FaCheckCircle } from "react-icons/fa";
import { GoXCircle } from "react-icons/go";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useProductSearch } from "../hooks/useProductSearch";
import { formatEAN, isValidEAN } from "../utils/eanValidator";
import { ProductFormData } from "../utils/productFormSchema";
import { BarcodeReader } from "./BarcodeReader";
import { useBarcodeReader } from "../hooks/useBarcodeReader";

interface EANInputProps {
  form: UseFormReturn<ProductFormData>;
  onProductFound: (
    product: { nome_do_produto: string; peso_do_produto: number } | null
  ) => void;
  onEANValidated: (isValid: boolean) => void;
}

export function EANInput({
  form,
  onProductFound,
  onEANValidated,
}: EANInputProps) {
  const { searchResult, isLoading, searchByEan } = useProductSearch();

  const { isReaderOpen, openReader, closeReader, handleBarcodeRead } =
    useBarcodeReader((result) => {
      console.log("Código de barras lido:", result);
      form.setValue("ean", result);
    });

  const eanValue = form.watch("ean");

  useEffect(() => {
    if (eanValue) {
      const cleanEan = formatEAN(eanValue);
      if (cleanEan !== eanValue) {
        form.setValue("ean", cleanEan);
        return;
      }

      if (cleanEan.length === 13) {
        const isValid = isValidEAN(cleanEan);
        console.log("EAN Value:", cleanEan, "Is Valid:", isValid);

        onEANValidated(isValid);

        if (isValid) {
          searchByEan(cleanEan);
        }
      } else {
        onEANValidated(false);
      }
    } else {
      onEANValidated(false);
    }
  }, [eanValue, searchByEan, form, onEANValidated]);

  useEffect(() => {
    console.log("Search result changed:", searchResult);
    if (eanValue && eanValue.length === 13 && isValidEAN(eanValue)) {
      onProductFound(searchResult || null);
    }
  }, [searchResult, onProductFound, eanValue]);

  const getStatusIcon = () => {
    if (isLoading) {
      return <LuLoader className="h-4 w-4 animate-spin text-blue-500" />;
    }
    if (eanValue && eanValue.length === 13 && isValidEAN(eanValue)) {
      if (searchResult) {
        return <FaCheckCircle className="h-4 w-4 text-green-500" />;
      } else {
        return <GoXCircle className="h-4 w-4 text-orange-500" />;
      }
    }
    return <LuSearch className="h-4 w-4 text-gray-400" />;
  };

  const getStatusMessage = () => {
    if (isLoading) return "Buscando produto...";
    if (eanValue && eanValue.length === 13 && isValidEAN(eanValue)) {
      if (searchResult) {
        return `Produto encontrado: ${searchResult.nome_do_produto}`;
      } else {
        return "Produto não encontrado - campos liberados para cadastro";
      }
    }
    return null;
  };

  const statusMessage = getStatusMessage();
  const handleResult = (codigo: string) => {
    console.log("Código lido:", codigo);
    handleBarcodeRead(codigo);
    closeReader();
  };

  const handleError = (error: string) => {
    console.error("Erro no scanner:", error);
  };
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="ean">EAN / Código de Barras *</Label>
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Input
              {...form.register("ean")}
              id="ean"
              placeholder="Digite o EAN (13 dígitos)"
              maxLength={13}
              className="pr-10"
            />
            <div className="absolute inset-y-0 right-0 flex items-center pr-3">
              {getStatusIcon()}
            </div>
          </div>
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={openReader}
            className="shrink-0"
            title="Escanear código de barras"
          >
            <LuScanBarcode className="h-4 w-4" />
          </Button>
        </div>

        {form.formState.errors.ean && (
          <p className="text-sm text-red-500">
            {form.formState.errors.ean.message}
          </p>
        )}
      </div>

      {statusMessage && (
        <div className="flex items-center gap-2">
          {searchResult ? (
            <Badge className="bg-green-50 text-green-700 border-green-200">
              <FaCheckCircle className="mr-1 h-3 w-3" />
              {statusMessage}
            </Badge>
          ) : (
            <Badge className="bg-orange-50 text-orange-700 border-orange-200">
              <GoXCircle className="mr-1 h-3 w-3" />
              {statusMessage}
            </Badge>
          )}
        </div>
      )}

      {isReaderOpen && (
        <BarcodeReader
          onResult={handleResult}
          onError={handleError}
          onClose={closeReader}
        />
      )}
    </div>
  );
}
