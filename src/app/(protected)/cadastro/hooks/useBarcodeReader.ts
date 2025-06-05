import { useState, useCallback } from "react";

interface UseBarcodeReaderReturn {
  isReaderOpen: boolean;
  scannedValue: string;
  lastScannedAt: Date | null;
  openReader: () => void;
  closeReader: () => void;
  handleBarcodeRead: (result: string) => void;
  clearValue: () => void;
  setValue: (value: string) => void;
}

export function useBarcodeReader(
  onScan?: (result: string) => void
): UseBarcodeReaderReturn {
  const [isReaderOpen, setIsReaderOpen] = useState(false);
  const [scannedValue, setScannedValue] = useState("");
  const [lastScannedAt, setLastScannedAt] = useState<Date | null>(null);

  const openReader = useCallback(() => {
    setIsReaderOpen(true);
  }, []);

  const closeReader = useCallback(() => {
    setIsReaderOpen(false);
  }, []);

  const handleBarcodeRead = useCallback(
    (result: string) => {
      setScannedValue(result);
      setLastScannedAt(new Date());

      if (onScan) {
        onScan(result);
      }
    },
    [onScan]
  );

  const clearValue = useCallback(() => {
    setScannedValue("");
    setLastScannedAt(null);
  }, []);

  const setValue = useCallback((value: string) => {
    setScannedValue(value);
  }, []);

  return {
    isReaderOpen,
    scannedValue,
    lastScannedAt,
    openReader,
    closeReader,
    handleBarcodeRead,
    clearValue,
    setValue,
  };
}
