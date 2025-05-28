"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { searchProductByEAN } from "../actions/searchProductByEAN";
import { isValidEAN } from "../utils/eanValidator";

export function useProductSearch() {
  const [currentEan, setCurrentEan] = useState("");
  const timeoutRef = useRef<NodeJS.Timeout | undefined>(undefined);

  const {
    data: searchResult,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["product-search", currentEan],
    queryFn: () => searchProductByEAN(currentEan),
    enabled: !!currentEan && isValidEAN(currentEan),
    staleTime: 5 * 60 * 1000, // 5 minutos
  });

  const searchByEan = useCallback((eanValue: string) => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    if (eanValue.length === 13 && isValidEAN(eanValue)) {
      timeoutRef.current = setTimeout(() => {
        setCurrentEan(eanValue);
      }, 300);
    } else {
      setCurrentEan("");
    }
  }, []);

  const clearSearch = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    setCurrentEan("");
  }, []);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return {
    searchResult,
    isLoading,
    error,
    searchByEan,
    clearSearch,
  };
}
