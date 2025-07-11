"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { Html5Qrcode } from "html5-qrcode";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { FaCamera, FaCameraRetro, FaSync, FaTimes } from "react-icons/fa";

interface BarcodeReaderProps {
  onResult: (data: string) => void;
  onError?: (error: string) => void;
  onClose?: () => void;
}

interface CameraDevice {
  id: string;
  label: string;
}

export function BarcodeReader({
  onResult,
  onError,
  onClose,
}: BarcodeReaderProps) {
  const [isScanning, setIsScanning] = useState(false);
  const [cameras, setCameras] = useState<CameraDevice[]>([]);
  const [currentCameraIndex, setCurrentCameraIndex] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);

  const html5QrCodeRef = useRef<Html5Qrcode | null>(null);
  const readerId = "barcode-reader";

  const getCameraDevices = async () => {
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      const videoDevices = devices
        .filter((device) => device.kind === "videoinput")
        .map((device, index) => ({
          id: device.deviceId,
          label: device.label || `Câmera ${index + 1}`,
        }));

      setCameras(videoDevices);

      // Priorizar câmera traseira em dispositivos móveis
      const isLikelyMobile =
        /Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
          navigator.userAgent
        );
      if (isLikelyMobile && videoDevices.length > 1) {
        // Tentar encontrar câmera traseira (environment)
        const backCameraIndex = videoDevices.findIndex(
          (camera) =>
            camera.label.toLowerCase().includes("back") ||
            camera.label.toLowerCase().includes("rear") ||
            camera.label.toLowerCase().includes("environment")
        );

        if (backCameraIndex !== -1) {
          setCurrentCameraIndex(backCameraIndex);
        }
      }
    } catch (err) {
      console.error("Erro ao obter dispositivos de câmera:", err);
      setError("Erro ao listar câmeras disponíveis");
    }
  };

  const checkCameraPermission = useCallback(async () => {
    try {
      // Verificações mais robustas para suporte a câmera
      if (!navigator.mediaDevices) {
        throw new Error("API MediaDevices não suportada neste navegador");
      }

      if (!navigator.mediaDevices.getUserMedia) {
        throw new Error("API getUserMedia não suportada neste navegador");
      }

      // Verificar se estamos em contexto seguro (HTTPS ou localhost)
      const isSecureContext =
        window.isSecureContext ||
        location.protocol === "https:" ||
        location.hostname === "localhost" ||
        location.hostname === "127.0.0.1";

      if (!isSecureContext) {
        throw new Error(
          "Câmera requer conexão segura (HTTPS). Acesse via HTTPS para usar a câmera no celular."
        );
      }

      // Tentar acessar a câmera com configurações específicas para mobile
      const constraints = {
        video: {
          facingMode: "environment", // Câmera traseira por padrão
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      stream.getTracks().forEach((track) => track.stop());

      setHasPermission(true);
      await getCameraDevices();
    } catch (err) {
      console.error("Erro ao verificar permissão da câmera:", err);

      let errorMessage = "Erro ao acessar a câmera";

      if (err instanceof Error) {
        if (err.name === "NotAllowedError") {
          errorMessage =
            "Permissão da câmera negada. Por favor, permita o acesso à câmera.";
        } else if (err.name === "NotFoundError") {
          errorMessage = "Nenhuma câmera encontrada neste dispositivo.";
        } else if (err.name === "NotSupportedError") {
          errorMessage = "Câmera não suportada neste navegador.";
        } else if (err.name === "SecurityError") {
          errorMessage =
            "Erro de segurança. Certifique-se de estar usando HTTPS.";
        } else {
          errorMessage = err.message;
        }
      }

      setError(errorMessage);
      setHasPermission(false);
      onError?.(errorMessage);
    }
  }, [onError]);

  const startScanningWithFallback = useCallback(async () => {
    if (html5QrCodeRef.current || !hasPermission || cameras.length === 0)
      return;

    try {
      const html5QrCode = new Html5Qrcode(readerId);
      html5QrCodeRef.current = html5QrCode;

      const currentCamera = cameras[currentCameraIndex];

      // Configuração mais simples para dispositivos com restrições
      const fallbackConfig = {
        fps: 5,
        qrbox: { width: 250, height: 250 },
        aspectRatio: 1.0,
      };

      await html5QrCode.start(
        { deviceId: { exact: currentCamera.id } },
        fallbackConfig,
        (decodedText) => {
          onResult(decodedText);
        },
        (errorMessage) => {
          console.debug("Erro de leitura (normal):", errorMessage);
        }
      );

      setIsScanning(true);
      setError(null);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Erro ao iniciar o scanner";
      setError(errorMessage);
      onError?.(errorMessage);
      html5QrCodeRef.current = null;
    }
  }, [cameras, currentCameraIndex, onResult, onError, hasPermission]);

  const startScanning = useCallback(async () => {
    if (html5QrCodeRef.current || !hasPermission || cameras.length === 0)
      return;

    try {
      setError(null);

      const html5QrCode = new Html5Qrcode(readerId);
      html5QrCodeRef.current = html5QrCode;

      const currentCamera = cameras[currentCameraIndex];

      // Configurações otimizadas para mobile baseadas no ScanApp
      const config = {
        fps: 10,
        qrbox: (viewfinderWidth: number, viewfinderHeight: number) => {
          // Função similar ao ScanApp para calcular o qrbox responsivo
          const minEdgePercentage = 0.7;
          const minEdgeSize = Math.min(viewfinderWidth, viewfinderHeight);
          const qrboxSize = Math.floor(minEdgeSize * minEdgePercentage);

          return {
            width: Math.min(qrboxSize, 300),
            height: Math.min(qrboxSize, 300),
          };
        },
        aspectRatio: 1.0,
        // Usar BarcodeDetector nativo se disponível (melhor performance)
        useBarCodeDetectorIfSupported: true,
        // Otimizações específicas para mobile
        rememberLastUsedCamera: true,
        showTorchButtonIfSupported: true,
        showZoomSliderIfSupported: true,
        defaultZoomValueIfSupported: 1.0,
      };

      await html5QrCode.start(
        { deviceId: { exact: currentCamera.id } },
        config,
        (decodedText) => {
          console.log("QR Code detectado:", decodedText);
          onResult(decodedText);
        },
        (errorMessage) => {
          // Erros de leitura são normais durante o scanning
          console.debug("Erro de leitura (normal):", errorMessage);
        }
      );

      setIsScanning(true);
    } catch (err) {
      console.error("Erro ao iniciar scanner:", err);

      let errorMessage = "Erro ao iniciar o scanner";

      if (err instanceof Error) {
        if (err.message.includes("OverconstrainedError")) {
          errorMessage =
            "Configurações da câmera não suportadas. Tentando configuração alternativa...";
          // Tentar novamente com configuração mais simples
          setTimeout(() => startScanningWithFallback(), 1000);
          return;
        } else {
          errorMessage = err.message;
        }
      }

      setError(errorMessage);
      onError?.(errorMessage);
      html5QrCodeRef.current = null;
    }
  }, [
    cameras,
    currentCameraIndex,
    onResult,
    onError,
    hasPermission,
    startScanningWithFallback,
  ]);

  const stopScanning = useCallback(async () => {
    if (!html5QrCodeRef.current) return;

    try {
      await html5QrCodeRef.current.stop();
      html5QrCodeRef.current.clear();
      html5QrCodeRef.current = null;
      setIsScanning(false);
    } catch (err) {
      console.error("Erro ao parar o scanner:", err);
    }
  }, []);

  useEffect(() => {
    checkCameraPermission();
    return () => {
      stopScanning();
    };
  }, [checkCameraPermission, stopScanning]);

  useEffect(() => {
    if (hasPermission && cameras.length > 0 && !isScanning) {
      startScanning();
    }
  }, [hasPermission, cameras.length, isScanning, startScanning]);

  const switchCamera = async () => {
    if (cameras.length <= 1) return;

    await stopScanning();

    const nextIndex = (currentCameraIndex + 1) % cameras.length;
    setCurrentCameraIndex(nextIndex);

    setTimeout(() => {
      startScanning();
    }, 100);
  };

  const requestPermission = async () => {
    setError(null);
    await checkCameraPermission();
  };

  if (hasPermission === null) {
    return (
      <Card className="w-full max-w-md mx-auto">
        <CardHeader>
          <CardTitle>Carregando Scanner</CardTitle>
          <CardDescription>Verificando permissões da câmera...</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  if (hasPermission === false) {
    const isSecureContext =
      window.isSecureContext ||
      location.protocol === "https:" ||
      location.hostname === "localhost" ||
      location.hostname === "127.0.0.1";

    return (
      <Card className="w-full max-w-md mx-auto">
        <CardHeader>
          <CardTitle>Permissão Necessária</CardTitle>
          <CardDescription>
            Precisamos acessar sua câmera para ler códigos de barras.
            {!isSecureContext && (
              <span className="block mt-2 text-orange-600 font-medium">
                ⚠️ Para usar no celular, acesse via HTTPS
              </span>
            )}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {error && (
            <Alert variant="destructive">
              <AlertDescription>
                {error}
                {!isSecureContext && (
                  <div className="mt-2 text-sm">
                    <strong>Dica:</strong> Se você está acessando do celular,
                    substitua <code>http://</code> por <code>https://</code> na
                    URL ou configure seu servidor para usar HTTPS.
                  </div>
                )}
              </AlertDescription>
            </Alert>
          )}
          <Button onClick={requestPermission} className="w-full">
            <FaCamera className="mr-2 h-4 w-4" />
            Permitir Acesso à Câmera
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <div>
          <CardTitle>Scanner de Código de Barras</CardTitle>
          <CardDescription>
            Posicione o código de barras dentro da área de leitura
          </CardDescription>
        </div>
        {onClose && (
          <Button
            onClick={onClose}
            variant="ghost"
            size="icon"
            className="h-6 w-6"
          >
            <FaTimes className="h-4 w-4" />
          </Button>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <div id={readerId} className="w-full" />

        <div className="flex gap-2">
          <Button
            onClick={isScanning ? stopScanning : startScanning}
            disabled={cameras.length === 0}
            variant={isScanning ? "destructive" : "default"}
            className="flex-1"
          >
            {isScanning ? (
              <>
                <FaCameraRetro className="mr-2 h-4 w-4" />
                Parar Scanner
              </>
            ) : (
              <>
                <FaCamera className="mr-2 h-4 w-4" />
                Iniciar Scanner
              </>
            )}
          </Button>

          {cameras.length > 1 && (
            <Button
              onClick={switchCamera}
              disabled={!isScanning}
              variant="outline"
              size="icon"
            >
              <FaSync className="h-4 w-4" />
            </Button>
          )}
        </div>

        {cameras.length > 0 && (
          <div className="text-sm text-muted-foreground text-center space-y-1">
            <p>
              Câmera: {cameras[currentCameraIndex]?.label}
              {cameras.length > 1 &&
                ` (${currentCameraIndex + 1}/${cameras.length})`}
            </p>
            <p>
              Contexto:{" "}
              {window.isSecureContext
                ? "🔒 Seguro (HTTPS)"
                : "⚠️ Inseguro (HTTP)"}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
