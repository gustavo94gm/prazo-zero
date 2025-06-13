"use client";

import { useState, useCallback, useMemo, useRef, useEffect } from "react";
import { ProductWithStatus } from "@/store/useProductStore";

export interface UsePageProductSelectionReturn {
  selectedProductIds: number[];
  selectedProducts: ProductWithStatus[];
  toggleProduct: (productId: number) => void;
  toggleAll: (products: ProductWithStatus[]) => void;
  clearSelection: () => void;
  isSelected: (productId: number) => boolean;
  isAllSelected: (products: ProductWithStatus[]) => boolean;
  selectedCount: number;
  cleanupInvalidSelections: (validProducts: ProductWithStatus[]) => void;
}

export function usePageProductSelection(
  allProducts: ProductWithStatus[]
): UsePageProductSelectionReturn {
  const [selectedProductIds, setSelectedProductIds] = useState<number[]>([]);
  const allProductsRef = useRef(allProducts);

  // Update ref when products change
  useEffect(() => {
    allProductsRef.current = allProducts;
  }, [allProducts]);

  const selectedProducts = useMemo(() => {
    return allProducts.filter((product) =>
      selectedProductIds.includes(product.id)
    );
  }, [allProducts, selectedProductIds]);

  const toggleProduct = useCallback((productId: number) => {
    setSelectedProductIds((prev) => {
      if (prev.includes(productId)) {
        return prev.filter((id) => id !== productId);
      } else {
        return [...prev, productId];
      }
    });
  }, []);

  const toggleAll = useCallback((products: ProductWithStatus[]) => {
    setSelectedProductIds((prev) => {
      const productIds = products.map((p) => p.id);
      const allSelected =
        productIds.length > 0 && productIds.every((id) => prev.includes(id));

      return allSelected ? [] : productIds;
    });
  }, []);

  const clearSelection = useCallback(() => {
    setSelectedProductIds([]);
  }, []);

  const cleanupInvalidSelections = useCallback(
    (validProducts: ProductWithStatus[]) => {
      setSelectedProductIds((prev) => {
        const validIds = validProducts.map((p) => p.id);
        const cleanedSelection = prev.filter((id) => validIds.includes(id));
        return cleanedSelection.length !== prev.length
          ? cleanedSelection
          : prev;
      });
    },
    []
  );

  const isSelected = useCallback(
    (productId: number) => {
      return selectedProductIds.includes(productId);
    },
    [selectedProductIds]
  );

  const isAllSelected = useCallback(
    (products: ProductWithStatus[]) => {
      if (products.length === 0) return false;
      const productIds = products.map((p) => p.id);
      return (
        productIds.length > 0 &&
        productIds.every((id) => selectedProductIds.includes(id))
      );
    },
    [selectedProductIds]
  );

  const selectedCount = selectedProductIds.length;

  return {
    selectedProductIds,
    selectedProducts,
    toggleProduct,
    toggleAll,
    clearSelection,
    isSelected,
    isAllSelected,
    selectedCount,
    cleanupInvalidSelections,
  };
}
