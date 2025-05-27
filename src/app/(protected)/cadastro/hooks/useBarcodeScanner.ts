"use client";

import { useState, useCallback, useRef } from "react";
import { BrowserMultiFormatReader } from "@zxing/library";
import { toast } from "react-hot-toast";

export function useBarcodeScanner() {
  const [isScanning, setIsScanning] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const codeReader = useRef<BrowserMultiFormatReader | null>(null);
  const currentStream = useRef<MediaStream | null>(null);

  const startScanning = useCallback(async (onResult: (code: string) => void) => {
    try {
      setIsScanning(true);
      setCameraError(null);

      if (!codeReader.current) {
        codeReader.current = new BrowserMultiFormatReader();
      }

      const result = await codeReader.current.decodeOnceFromVideoDevice();
      
      if (result) {
        onResult(result.getText());
        toast.success("Código escaneado com sucesso!");
      }
    } catch (error: any) {
      console.error("Erro ao escanear código:", error);
      
      if (error.name === "NotAllowedError") {
        setCameraError("Acesso à câmera negado. Verifique as permissões.");
        toast.error("Acesso à câmera negado");
      } else if (error.name === "NotFoundError") {
        setCameraError("Nenhuma câmera encontrada no dispositivo.");
        toast.error("Câmera não encontrada");
      } else {
        setCameraError("Erro ao acessar a câmera");
        toast.error("Erro ao escanear código");
      }
    } finally {
      setIsScanning(false);
    }
  }, []);

  const stopScanning = useCallback(() => {
    if (codeReader.current) {
      codeReader.current.reset();
    }
    
    if (currentStream.current) {
      currentStream.current.getTracks().forEach(track => track.stop());
      currentStream.current = null;
    }
    
    setIsScanning(false);
    setCameraError(null);
  }, []);

  return {
    isScanning,
    cameraError,
    startScanning,
    stopScanning,
  };
}
