"use client";

import React, { useState, useEffect } from "react";
import { useProductStore } from "@/store/useProductStore";
import {
  ProductFilters,
  FilterOptions,
} from "@/app/(protected)/avisos/components/ProductFilters";
import { ProductsTable } from "@/app/(protected)/avisos/components/ProductsTable";
import { ProductsDashboard } from "@/app/(protected)/avisos/components/ProductsDashboard";
import { BatchActions } from "@/app/(protected)/avisos/components/BatchActions";
import { ProductDetail } from "@/app/(protected)/avisos/components/ProductDetail";

export type ProductWithStatus = {
  id: number;
  nome_do_produto: string;
  data_de_validade_do_produto: string;
  lote_do_produto: string;
  quantidade_em_estoque: number;
  ean: string;
  peso_do_produto: number;
  data_de_cadastro: string;
  status: "normal" | "near_expiration" | "expired";
  daysUntilExpiration?: number;
};

export default function AvisosClient() {
  const {
    products,
    notifications,
    alertDays,
    setAlertDays,
    isLoading,
    initializeRealtimeSubscription,
    syncProductsFromDB,
  } = useProductStore();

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

  // Inicializa a assinatura realtime
  useEffect(() => {
    const unsubscribe = initializeRealtimeSubscription();

    // Sincroniza produtos ao montar o componente
    syncProductsFromDB();

    return () => {
      unsubscribe();
    };
  }, [initializeRealtimeSubscription, syncProductsFromDB]);

  // Filtra e ordena os produtos baseado nos filtros atuais
  const filteredProducts = React.useMemo(() => {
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
          product.lote_do_produto?.toLowerCase().includes(searchLower) ||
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
  const stats = React.useMemo(() => {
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

        <div className="flex space-x-2">
          <button
            onClick={() => syncProductsFromDB()}
            className="inline-flex items-center px-3 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-4 w-4 mr-1.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
              />
            </svg>
            Atualizar produtos
          </button>
        </div>
      </div>

      <div className="flex-grow flex flex-col pb-10">
        <ProductsTable
          products={filteredProducts}
          isLoading={isLoading}
          onProductSelect={handleProductSelect}
        />
      </div>

      <BatchActions
        selectedProducts={selectedProducts}
        onClearSelection={() => setSelectedProducts([])}
        onGenerateReport={handleGenerateReport}
        onPrintLabels={handlePrintLabels}
      />

      {showProductDetail && (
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
