"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { Html5Qrcode, Html5QrcodeSupportedFormats } from "html5-qrcode";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface BarcodeReaderProps {
  isOpen: boolean;
  onClose: () => void;
  onBarcodeRead: (result: string) => void;
  placeholder?: string;
}

export function BarcodeReader({
  isOpen,
  onClose,
  onBarcodeRead,
  placeholder = "Código de barras será preenchido automaticamente",
}: BarcodeReaderProps) {
  const [scannedResult, setScannedResult] = useState<string>("");
  const [isScanning, setIsScanning] = useState(false);
  const [scannerError, setScannerError] = useState<string>("");
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);

  // Refs para controle
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const isComponentMounted = useRef(true);
  const cleanupInProgress = useRef(false);
  const scannerElementId = useRef(
    `barcode-reader-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
  ).current;

  // Função de sucesso do scan
  const handleScanSuccess = useCallback(
    (decodedText: string) => {
      if (!isComponentMounted.current || cleanupInProgress.current) return;

      console.log("📷 Código escaneado com sucesso:", decodedText);
      setScannedResult(decodedText);

      // Parar scanner e enviar resultado
      stopScanner().then(() => {
        if (isComponentMounted.current) {
          onBarcodeRead(decodedText);
          onClose();
        }
      });
    },
    [onBarcodeRead, onClose]
  );

  // Função de erro do scan (não precisamos fazer nada especial)
  const handleScanFailure = useCallback((error: string) => {
    // Apenas logar erros importantes
    if (
      !error.includes("QR code parse error") &&
      !error.includes("NotFoundException") &&
      !error.includes("No MultiFormat Readers")
    ) {
      console.log("📷 Erro de scan:", error);
    }
  }, []);

  // Função para parar o scanner de forma segura
  const stopScanner = useCallback(async () => {
    if (cleanupInProgress.current || !scannerRef.current) {
      return Promise.resolve();
    }

    cleanupInProgress.current = true;
    console.log("🛑 Parando scanner...");

    try {
      if (scannerRef.current.isScanning) {
        await scannerRef.current.stop();
        console.log("✅ Scanner parado com sucesso");
      }
    } catch (error) {
      console.log("⚠️ Erro ao parar scanner (ignorando):", error);
    } finally {
      setIsScanning(false);
      cleanupInProgress.current = false;
    }
  }, []);

  // Função para limpar completamente o scanner
  const clearScanner = useCallback(async () => {
    if (cleanupInProgress.current) {
      return Promise.resolve();
    }

    cleanupInProgress.current = true;
    console.log("🧹 Limpando scanner...");

    try {
      if (scannerRef.current) {
        // Parar primeiro se estiver rodando
        if (scannerRef.current.isScanning) {
          await scannerRef.current.stop();
        }

        // Limpar o scanner
        scannerRef.current.clear();
        console.log("✅ Scanner limpo com sucesso");
      }
    } catch (error) {
      console.log("⚠️ Erro durante limpeza (ignorando):", error);
    } finally {
      scannerRef.current = null;
      setIsScanning(false);
      cleanupInProgress.current = false;

      // Fallback: limpar DOM manualmente
      setTimeout(() => {
        const element = document.getElementById(scannerElementId);
        if (element) {
          element.innerHTML = "";
        }
      }, 100);
    }
  }, [scannerElementId]);

  // Função para verificar e solicitar permissões
  const requestCameraPermissions = useCallback(async () => {
    try {
      console.log("🔐 Solicitando permissões da câmera...");

      // Verificar se getUserMedia está disponível
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error("getUserMedia não suportado");
      }

      // Solicitar permissão explicitamente usando getUserMedia
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });

      // Parar o stream imediatamente (só queríamos a permissão)
      stream.getTracks().forEach((track) => track.stop());

      console.log("✅ Permissões da câmera concedidas");
      setHasPermission(true);
      return true;
    } catch (error: any) {
      console.error("❌ Erro ao solicitar permissões:", error);
      setHasPermission(false);

      let errorMessage = "Erro ao acessar a câmera.";

      if (error.name === "NotAllowedError") {
        errorMessage =
          "Permissão da câmera negada. Clique no ícone da câmera na barra de endereços para permitir.";
      } else if (error.name === "NotFoundError") {
        errorMessage = "Nenhuma câmera encontrada no dispositivo.";
      } else if (error.name === "NotReadableError") {
        errorMessage = "Câmera está sendo usada por outro aplicativo.";
      } else if (error.message.includes("getUserMedia não suportado")) {
        errorMessage = "Câmera não suportada. Use HTTPS ou localhost.";
      }

      setScannerError(errorMessage);
      return false;
    }
  }, []);

  // Função para iniciar o scanner
  const startScanner = useCallback(async () => {
    if (!isOpen || !isComponentMounted.current || cleanupInProgress.current)
      return;

    console.log("🚀 Iniciando scanner...");
    setIsScanning(true);
    setScannerError("");

    // Primeiro solicitar permissões explicitamente
    const hasPermissionGranted = await requestCameraPermissions();
    if (!hasPermissionGranted) {
      setIsScanning(false);
      return;
    }

    // Aguardar um pouco para o DOM estar pronto
    await new Promise((resolve) => setTimeout(resolve, 300));

    try {
      const element = document.getElementById(scannerElementId);
      if (!element || !isComponentMounted.current) {
        console.log("❌ Elemento não encontrado");
        setIsScanning(false);
        return;
      }

      // Criar novo scanner
      scannerRef.current = new Html5Qrcode(scannerElementId);

      // Configuração da câmera
      const config = {
        fps: 10,
        qrbox: { width: 300, height: 300 },
        formatsToSupport: [Html5QrcodeSupportedFormats.EAN_13],
        aspectRatio: 1.0,
        disableFlip: false,
      };

      // Iniciar scanning com câmera (agora com permissão já concedida)
      await scannerRef.current.start(
        { facingMode: "environment" }, // Usar câmera traseira
        config,
        handleScanSuccess,
        handleScanFailure
      );

      console.log("✅ Scanner iniciado com sucesso");
    } catch (error: any) {
      console.error("❌ Erro ao iniciar scanner:", error);

      let errorMessage = "Erro ao inicializar a câmera.";

      if (error.name === "NotAllowedError") {
        errorMessage =
          "Permissão da câmera negada. Permitir acesso à câmera nas configurações do navegador.";
        setHasPermission(false);
      } else if (error.name === "NotFoundError") {
        errorMessage = "Nenhuma câmera encontrada no dispositivo.";
      } else if (error.name === "NotReadableError") {
        errorMessage = "Câmera está sendo usada por outro aplicativo.";
      }

      setScannerError(errorMessage);
      setIsScanning(false);
      scannerRef.current = null;
    }
  }, [
    isOpen,
    scannerElementId,
    handleScanSuccess,
    handleScanFailure,
    requestCameraPermissions,
  ]);

  // Effect para resetar estados quando modal abre/fecha
  useEffect(() => {
    if (isOpen) {
      // Reset estados quando modal abre
      setHasPermission(null);
      setScannerError("");
      setScannedResult("");
      setIsScanning(false);
    } else {
      // Limpar quando modal fecha
      stopScanner();
      clearScanner();
    }
  }, [isOpen, stopScanner, clearScanner]);

  // Cleanup ao desmontar componente
  useEffect(() => {
    return () => {
      console.log("🔄 Componente sendo desmontado");
      isComponentMounted.current = false;
      clearScanner();
    };
  }, [clearScanner]);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Scanner de Código de Barras</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Campo de entrada manual */}
          <div className="space-y-2">
            <Label htmlFor="manual-input">
              Ou digite o código manualmente:
            </Label>
            <Input
              id="manual-input"
              placeholder={placeholder}
              value={scannedResult}
              onChange={(e) => setScannedResult(e.target.value)}
            />
          </div>

          {/* Container do scanner */}
          <div className="space-y-2">
            <Label>Scanner da Câmera:</Label>
            <div className="border rounded-lg p-4 min-h-[300px] flex items-center justify-center">
              {/* Estado inicial - sem permissão ainda */}
              {hasPermission === null && !isScanning && (
                <div className="text-center">
                  <p className="text-muted-foreground mb-4">
                    Clique no botão abaixo para permitir acesso à câmera.
                    <br />
                    <small className="text-xs opacity-70">
                      Aparecerá um popup do navegador solicitando permissão.
                    </small>
                  </p>
                  <Button onClick={startScanner} size="lg" className="mb-2">
                    🔓 Permitir Acesso à Câmera
                  </Button>
                  <p className="text-xs text-muted-foreground">
                    💡 Use localhost ou HTTPS para melhor compatibilidade
                  </p>
                </div>
              )}

              {/* Permissão negada */}
              {hasPermission === false && (
                <div className="text-center">
                  <p className="text-red-500 mb-4 font-medium">
                    {scannerError}
                  </p>
                  <p className="text-xs text-muted-foreground mb-4">
                    🔍 Se não apareceu popup, clique no ícone de câmera/cadeado
                    na barra de endereços
                  </p>
                  <Button onClick={startScanner} variant="outline">
                    🔄 Tentar Novamente
                  </Button>
                </div>
              )}

              {/* Permissão concedida, iniciando scanner */}
              {hasPermission === true && !isScanning && (
                <div className="text-center">
                  <p className="text-green-600 mb-4 font-medium">
                    ✅ Permissão concedida! Iniciando câmera...
                  </p>
                  <div className="animate-pulse">
                    <div className="w-8 h-8 bg-green-200 rounded-full mx-auto"></div>
                  </div>
                </div>
              )}

              {/* Scanner ativo */}
              {isScanning && (
                <div className="w-full">
                  <div className="w-full h-full relative">
                    <div className="w-full h-full">
                      <div id={scannerElementId} className="w-full" />
                    </div>
                    <div className="text-center mt-2">
                      <p className="text-xs text-muted-foreground">
                        📱 Aponte a câmera para o código de barras
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Erro durante o scanning */}
              {scannerError && hasPermission === true && !isScanning && (
                <div className="text-center">
                  <p className="text-red-500 mb-4 font-medium">
                    {scannerError}
                  </p>
                  <Button onClick={startScanner} variant="outline">
                    🔄 Tentar Novamente
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* Botões de ação */}
          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            {scannedResult && (
              <Button
                onClick={() => {
                  onBarcodeRead(scannedResult);
                  onClose();
                }}
              >
                Usar Código
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
