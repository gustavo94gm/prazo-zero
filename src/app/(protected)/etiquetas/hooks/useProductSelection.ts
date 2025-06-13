"use client";

import { useState, useCallback } from "react";
import { ProductWithStatus } from "@/store/useProductStore";

export interface UseProductSelectionReturn {
  selectedProducts: number[];
  toggleProduct: (productId: number) => void;
  toggleAll: (products: ProductWithStatus[]) => void;
  clearSelection: () => void;
  isSelected: (productId: number) => boolean;
  isAllSelected: (products: ProductWithStatus[]) => boolean;
  selectedCount: number;
  getSelectedProducts: (products: ProductWithStatus[]) => ProductWithStatus[];
  cleanupInvalidSelections: (validProductIds: number[]) => void;
}

export function useProductSelection(): UseProductSelectionReturn {
  const [selectedProducts, setSelectedProducts] = useState<number[]>([]);

  const toggleProduct = useCallback((productId: number) => {
    setSelectedProducts((prev) => {
      const newSelection = prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId];

      return newSelection;
    });
  }, []);

  const toggleAll = useCallback((products: ProductWithStatus[]) => {
    setSelectedProducts((prev) => {
      const allProductIds = products.map((p) => p.id);
      const allSelected =
        allProductIds.length > 0 &&
        allProductIds.every((id) => prev.includes(id));

      const newSelection = allSelected ? [] : allProductIds;
      return newSelection;
    });
  }, []);

  const clearSelection = useCallback(() => {
    setSelectedProducts([]);
  }, []);

  const cleanupInvalidSelections = useCallback((validProductIds: number[]) => {
    setSelectedProducts((prev) => {
      const validSelection = prev.filter((id) => validProductIds.includes(id));
      return validSelection.length !== prev.length ? validSelection : prev;
    });
  }, []);

  const isSelected = useCallback(
    (productId: number) => {
      return selectedProducts.includes(productId);
    },
    [selectedProducts]
  );

  const isAllSelected = useCallback(
    (products: ProductWithStatus[]) => {
      if (products.length === 0) return false;
      const allProductIds = products.map((p) => p.id);
      return (
        allProductIds.length > 0 &&
        allProductIds.every((id) => selectedProducts.includes(id))
      );
    },
    [selectedProducts]
  );

  const selectedCount = selectedProducts.length;

  const getSelectedProducts = useCallback(
    (products: ProductWithStatus[]) => {
      return products.filter((product) =>
        selectedProducts.includes(product.id)
      );
    },
    [selectedProducts]
  );

  return {
    selectedProducts,
    toggleProduct,
    toggleAll,
    clearSelection,
    isSelected,
    isAllSelected,
    selectedCount,
    getSelectedProducts,
    cleanupInvalidSelections,
  };
}
