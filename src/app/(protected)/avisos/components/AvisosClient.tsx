"use client";

import React, { useState, useMemo } from "react";
import { useRealtimeData } from "@/hooks/useRealtimeData";
import { useProductStore } from "@/store/useProductStore";
import {
  ProductFilters,
  FilterOptions,
} from "@/app/(protected)/avisos/components/ProductFilters";
import { ProductsTable } from "@/app/(protected)/avisos/components/ProductsTable";
import { ProductsDashboard } from "@/app/(protected)/avisos/components/ProductsDashboard";
import { BatchActions } from "@/app/(protected)/avisos/components/BatchActions";
import { ProductDetail } from "@/app/(protected)/avisos/components/ProductDetail";
import { calculateDaysUntilExpiration } from "@/utils/dateUtils";

export type ProductWithStatus = {
  id: number;
  nome_do_produto: string;
  data_de_validade: string; // Campo atualizado
  lote: string; // Campo atualizado
  quantidade_em_estoque: number;
  ean: string;
  peso_do_produto: number;
  data_de_cadastro: string;
  status: "normal" | "near_expiration" | "expired";
  daysUntilExpiration?: number;
};

export default function AvisosClient() {
  const { data: realtimeProducts, isLoading: isRealtimeLoading } =
    useRealtimeData();
  const { alertDays, setAlertDays } = useProductStore();

  const [filters, setFilters] = useState<FilterOptions>({
    status: "all",
    sortBy: "expiration_date",
    sortOrder: "asc",
    search: "",
  });

  const [selectedProducts, setSelectedProducts] = useState<ProductWithStatus[]>(
    []
  );
  const [selectedProduct, setSelectedProduct] =
    useState<ProductWithStatus | null>(null);
  const [showProductDetail, setShowProductDetail] = useState(false);

  // Transforma os produtos Realtime para incluir status e dias até expiração
  const products = useMemo(() => {
    return realtimeProducts.map((product) => {
      const daysUntilExpiration = calculateDaysUntilExpiration(
        product.data_de_validade // Campo atualizado
      );
      let status: "normal" | "near_expiration" | "expired" = "normal";

      if (daysUntilExpiration < 0) {
        status = "expired";
      } else if (daysUntilExpiration <= alertDays) {
        status = "near_expiration";
      }

      return {
        ...product,
        nome_do_produto: product.nome_do_produto || "",
        ean: product.ean || product.produto_ean,
        peso_do_produto: product.peso_do_produto || 0,
        status,
        daysUntilExpiration,
      };
    });
  }, [realtimeProducts, alertDays]);

  // Calcula as notificações com base nos produtos com status
  const notifications = useMemo(() => {
    return products.reduce<{
      nearExpiration: ProductWithStatus[];
      expired: ProductWithStatus[];
    }>(
      (acc, product) => {
        if (product.status === "expired") {
          acc.expired.push(product);
        } else if (product.status === "near_expiration") {
          acc.nearExpiration.push(product);
        }
        return acc;
      },
      { nearExpiration: [], expired: [] }
    );
  }, [products]);

  // Filtra e ordena os produtos baseado nos filtros atuais
  const filteredProducts = useMemo(() => {
    // Aplica filtros
    let filtered = [...products];

    // Filtra por status
    if (filters.status !== "all") {
      filtered = filtered.filter(
        (product) => product.status === filters.status
      );
    }

    // Filtra por texto de busca
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(
        (product) =>
          product.nome_do_produto.toLowerCase().includes(searchLower) ||
          product.lote?.toLowerCase().includes(searchLower) || // Campo atualizado
          product.ean?.toLowerCase().includes(searchLower)
      );
    }

    // Ordena produtos
    filtered.sort((a, b) => {
      const multiplier = filters.sortOrder === "asc" ? 1 : -1;

      switch (filters.sortBy) {
        case "name":
          return (
            multiplier * a.nome_do_produto.localeCompare(b.nome_do_produto)
          );
        case "expiration_date":
          return (
            multiplier *
            ((a.daysUntilExpiration || 0) - (b.daysUntilExpiration || 0))
          );
        case "stock":
          return (
            multiplier * (a.quantidade_em_estoque - b.quantidade_em_estoque)
          );
        default:
          return 0;
      }
    });

    return filtered;
  }, [products, filters]);

  // Calcula estatísticas para o dashboard
  const stats = useMemo(() => {
    const expired = notifications.expired.length;
    const nearExpiration = notifications.nearExpiration.length;
    const normal = products.length - expired - nearExpiration;

    return {
      total: products.length,
      expired,
      nearExpiration,
      normal,
    };
  }, [products, notifications]);

  const handleFilterChange = (newFilters: FilterOptions) => {
    setFilters(newFilters);
  };

  const handleAlertDaysChange = (days: number) => {
    setAlertDays(days);
  };

  const handleProductSelect = (product: ProductWithStatus) => {
    setSelectedProduct(product);
    setShowProductDetail(true);
  };

  const handleGenerateReport = () => {
    console.log("Gerar relatório para:", selectedProducts);
  };

  const handlePrintLabels = () => {
    console.log("Imprimir etiquetas para:", selectedProducts);
  };

  return (
    <div className="flex flex-col h-full">
      <ProductsDashboard stats={stats} alertDays={alertDays} />

      <ProductFilters
        filters={filters}
        onFilterChange={handleFilterChange}
        alertDays={alertDays}
        onAlertDaysChange={handleAlertDaysChange}
      />

      <div className="mb-4 flex items-center justify-between">
        <div>
          <span className="text-sm text-gray-600">
            {filteredProducts.length} produtos encontrados
          </span>
        </div>
      </div>

      <div className="flex-grow flex flex-col pb-10">
        <ProductsTable
          products={filteredProducts}
          isLoading={isRealtimeLoading}
          onProductSelect={handleProductSelect}
          selectedProducts={selectedProducts}
          onSelectionChange={setSelectedProducts}
        />
      </div>

      <BatchActions
        selectedProducts={selectedProducts}
        onClearSelection={() => setSelectedProducts([])}
        onGenerateReport={handleGenerateReport}
        onPrintLabels={handlePrintLabels}
      />

      {showProductDetail && selectedProduct && (
        <ProductDetail
          product={selectedProduct}
          onClose={() => {
            setShowProductDetail(false);
            setSelectedProduct(null);
          }}
        />
      )}
    </div>
  );
}
