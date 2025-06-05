"use client";

import { useEffect, useRef, useState } from "react";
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
import { FaCamera, FaCameraRetro, FaSync } from "react-icons/fa";

interface BarcodeReaderProps {
  onResult: (data: string) => void;
  onError?: (error: string) => void;
}

interface CameraDevice {
  id: string;
  label: string;
}

export function BarcodeReader({ onResult, onError }: BarcodeReaderProps) {
  const [isScanning, setIsScanning] = useState(false);
  const [cameras, setCameras] = useState<CameraDevice[]>([]);
  const [currentCameraIndex, setCurrentCameraIndex] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);

  const html5QrCodeRef = useRef<Html5Qrcode | null>(null);
  const readerId = "barcode-reader";

  useEffect(() => {
    checkCameraPermission();
    return () => {
      stopScanning();
    };
  }, []);

  const checkCameraPermission = async () => {
    try {
      if (
        !(
          "mediaDevices" in navigator &&
          "getUserMedia" in navigator.mediaDevices
        )
      ) {
        throw new Error("Camera não suportada neste navegador");
      }

      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      stream.getTracks().forEach((track) => track.stop());

      setHasPermission(true);
      await getCameraDevices();
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Erro ao acessar a câmera";
      setError(errorMessage);
      setHasPermission(false);
      onError?.(errorMessage);
    }
  };

  const getCameraDevices = async () => {
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      const videoDevices = devices
        .filter((device) => device.kind === "videoinput")
        .map((device) => ({
          id: device.deviceId,
          label: device.label || `Câmera ${device.deviceId.slice(0, 8)}`,
        }));

      setCameras(videoDevices);
    } catch (err) {
      console.error("Erro ao obter dispositivos de câmera:", err);
    }
  };

  const startScanning = async () => {
    if (html5QrCodeRef.current || !hasPermission || cameras.length === 0)
      return;

    try {
      setError(null);

      const html5QrCode = new Html5Qrcode(readerId);
      html5QrCodeRef.current = html5QrCode;

      const currentCamera = cameras[currentCameraIndex];
      const config = {
        fps: 10,
        qrbox: { width: 250, height: 250 },
        aspectRatio: 1.0,
      };

      await html5QrCode.start(
        { deviceId: { exact: currentCamera.id } },
        config,
        (decodedText) => {
          onResult(decodedText);
        },
        (errorMessage) => {
          console.log("Erro de leitura (normal):", errorMessage);
        }
      );

      setIsScanning(true);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Erro ao iniciar o scanner";
      setError(errorMessage);
      onError?.(errorMessage);
      html5QrCodeRef.current = null;
    }
  };

  const stopScanning = async () => {
    if (!html5QrCodeRef.current) return;

    try {
      await html5QrCodeRef.current.stop();
      html5QrCodeRef.current.clear();
      html5QrCodeRef.current = null;
      setIsScanning(false);
    } catch (err) {
      console.error("Erro ao parar o scanner:", err);
    }
  };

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
    return (
      <Card className="w-full max-w-md mx-auto">
        <CardHeader>
          <CardTitle>Permissão Necessária</CardTitle>
          <CardDescription>
            Precisamos acessar sua câmera para ler códigos de barras
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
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
      <CardHeader>
        <CardTitle>Scanner de Código de Barras</CardTitle>
        <CardDescription>
          Posicione o código de barras dentro da área de leitura
        </CardDescription>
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
          <p className="text-sm text-muted-foreground text-center">
            Câmera: {cameras[currentCameraIndex]?.label}
            {cameras.length > 1 &&
              ` (${currentCameraIndex + 1}/${cameras.length})`}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
