"use client";

import { useState, useEffect } from "react";
import { UseFormReturn } from "react-hook-form";
import {
  LuCamera,
  LuSearch,
  LuLoader,
  LuQrCode,
} from "react-icons/lu";
import { FaCheckCircle } from "react-icons/fa";
import { GoXCircle } from "react-icons/go";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useProductSearch } from "../hooks/useProductSearch";
import { useBarcodeScanner } from "../hooks/useBarcodeScanner";
import { formatEAN, isValidEAN } from "../utils/eanValidator";
import { ProductFormData } from "../utils/productFormSchema";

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
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { searchResult, isLoading, searchByEan } = useProductSearch();
  const { isScanning, cameraError, startScanning, stopScanning } =
    useBarcodeScanner();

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

  const handleScan = async () => {
    await startScanning((code) => {
      form.setValue("ean", code);
      setIsDialogOpen(false);
      stopScanning();
    });
  };

  const handleDialogClose = () => {
    stopScanning();
    setIsDialogOpen(false);
  };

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

          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button type="button" variant="outline" size="icon">
                <LuCamera className="h-4 w-4" />
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <LuQrCode className="h-5 w-5" />
                  Escanear Código de Barras
                </DialogTitle>
                <DialogDescription>
                  Posicione o código de barras na frente da câmera para
                  escaneá-lo automaticamente.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                {!isScanning ? (
                  <Button onClick={handleScan} className="w-full">
                    <LuCamera className="mr-2 h-4 w-4" />
                    Iniciar Câmera
                  </Button>
                ) : (
                  <div className="space-y-4">
                    <div
                      id="scanner-container"
                      className="w-full h-64 bg-black rounded-lg flex items-center justify-center"
                    >
                      <div className="text-white text-center">
                        <LuCamera className="h-8 w-8 mx-auto mb-2" />
                        <p>Posicione o código de barras na câmera</p>
                      </div>
                    </div>
                    <Button
                      onClick={handleDialogClose}
                      variant="outline"
                      className="w-full"
                    >
                      Cancelar
                    </Button>
                  </div>
                )}
                {cameraError && (
                  <div className="p-3 rounded-lg bg-red-50 border border-red-200">
                    <p className="text-sm text-red-600">{cameraError}</p>
                  </div>
                )}
              </div>
            </DialogContent>
          </Dialog>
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
    </div>
  );
}
