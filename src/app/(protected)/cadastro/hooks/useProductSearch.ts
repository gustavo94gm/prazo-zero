"use client";

import { useState, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { searchProductByEAN } from "../actions/searchProductByEAN";
import { isValidEAN } from "../utils/eanValidator";
import { ProductSearchResult } from "../types/forms";

export function useProductSearch() {
  const [ean, setEan] = useState("");
  const [debouncedEan, setDebouncedEan] = useState("");

  const { data: searchResult, isLoading, error } = useQuery({
    queryKey: ["product-search", debouncedEan],
    queryFn: () => searchProductByEAN(debouncedEan),
    enabled: !!debouncedEan && isValidEAN(debouncedEan),
    staleTime: 5 * 60 * 1000, // 5 minutos
  });

  const searchByEan = useCallback((eanValue: string) => {
    setEan(eanValue);
    
    const timeoutId = setTimeout(() => {
      if (isValidEAN(eanValue)) {
        setDebouncedEan(eanValue);
      } else {
        setDebouncedEan("");
      }
    }, 300);

    return () => clearTimeout(timeoutId);
  }, []);

  const clearSearch = useCallback(() => {
    setEan("");
    setDebouncedEan("");
  }, []);

  return {
    ean,
    searchResult,
    isLoading,
    error,
    searchByEan,
    clearSearch,
    isValidEan: isValidEAN(ean)
  };
}
