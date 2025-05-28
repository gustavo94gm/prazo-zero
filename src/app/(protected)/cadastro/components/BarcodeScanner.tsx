"use client";

import { useState } from "react";
import { LuCamera, LuX } from "react-icons/lu";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useBarcodeScanner } from "../hooks/useBarcodeScanner";

interface BarcodeScannerProps {
  onScan: (code: string) => void;
}

export function BarcodeScanner({ onScan }: BarcodeScannerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { isScanning, cameraError, startScanning, stopScanning } = useBarcodeScanner();

  const handleScan = async () => {
    await startScanning((code) => {
      onScan(code);
      setIsOpen(false);
      stopScanning();
    });
  };

  const handleClose = () => {
    stopScanning();
    setIsOpen(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button type="button" variant="outline" className="w-full">
          <LuCamera className="mr-2 h-4 w-4" />
          Escanear Código de Barras
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Escanear Código de Barras</DialogTitle>
          <DialogDescription>
            Posicione o código de barras na frente da câmera para escaneá-lo automaticamente.
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4">
          {!isScanning && !cameraError && (
            <div className="text-center space-y-4">
              <div className="mx-auto w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center">
                <LuCamera className="h-12 w-12 text-gray-400" />
              </div>
              <p className="text-sm text-gray-600">
                Clique no botão abaixo para iniciar o escaneamento
              </p>
              <Button onClick={handleScan} className="w-full">
                Iniciar Câmera
              </Button>
            </div>
          )}

          {isScanning && (
            <div className="text-center space-y-4">
              <div className="mx-auto w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center animate-pulse">
                <LuCamera className="h-12 w-12 text-blue-500" />
              </div>
              <p className="text-sm text-blue-600">
                Escaneando... Posicione o código de barras na câmera
              </p>
              <Button onClick={stopScanning} variant="outline" className="w-full">
                Cancelar
              </Button>
            </div>
          )}

          {cameraError && (
            <div className="text-center space-y-4">
              <div className="mx-auto w-24 h-24 bg-red-100 rounded-full flex items-center justify-center">
                <LuX className="h-12 w-12 text-red-500" />
              </div>
              <div className="space-y-2">
                <p className="text-sm font-medium text-red-600">Erro na Câmera</p>
                <p className="text-sm text-red-500">{cameraError}</p>
              </div>
              <div className="space-y-2">
                <Button onClick={handleScan} variant="outline" className="w-full">
                  Tentar Novamente
                </Button>
                <Button onClick={handleClose} className="w-full">
                  Fechar
                </Button>
              </div>
            </div>
          )}
        </div>

        <div className="text-xs text-gray-500 text-center">
          Certifique-se de que seu navegador tenha permissão para acessar a câmera
        </div>
      </DialogContent>
    </Dialog>
  );
}
