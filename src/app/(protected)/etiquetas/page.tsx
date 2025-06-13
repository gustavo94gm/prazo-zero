"use client";

import { useState, useMemo, useEffect } from "react";
import { Toaster } from "react-hot-toast";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { LuPrinter, LuTags } from "react-icons/lu";
import { useProductStore } from "@/store/useProductStore";
import { ProductFilters } from "./components/ProductFilters";
import { ProductsTable } from "./components/ProductsTable";
import { BulkLabelDialog } from "./components/BulkLabelDialog";
import { ProductFilter } from "./types/label";
import { usePageProductSelection } from "./hooks/usePageProductSelection";

export default function EtiquetasPage() {
  const { products, isLoading } = useProductStore();
  const [showBulkDialog, setShowBulkDialog] = useState(false);

  const {
    selectedProducts,
    toggleProduct,
    toggleAll,
    clearSelection,
    isSelected,
    isAllSelected,
    cleanupInvalidSelections,
  } = usePageProductSelection(products);

  const [filters, setFilters] = useState<ProductFilter>({
    search: "",
    status: "all",
    minStock: 0,
    maxStock: 1000,
    sortBy: "data_de_cadastro",
    sortDirection: "desc",
  });

  const filteredProductsCount = useMemo(() => {
    let filtered = products;

    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(
        (product) =>
          product.nome_do_produto?.toLowerCase().includes(searchLower) ||
          product.ean?.toLowerCase().includes(searchLower) ||
          product.lote_do_produto?.toLowerCase().includes(searchLower)
      );
    }

    if (filters.status !== "all") {
      filtered = filtered.filter(
        (product) => product.status === filters.status
      );
    }

    filtered = filtered.filter(
      (product) =>
        product.quantidade_em_estoque >= filters.minStock &&
        product.quantidade_em_estoque <= filters.maxStock
    );

    return filtered.length;
  }, [products, filters]);

  const handleOpenBulkDialog = () => {
    if (selectedProducts.length > 0) {
      setShowBulkDialog(true);
    }
  };

  const handleBulkSuccess = () => {
    clearSelection();
    setShowBulkDialog(false);
  };

  const productsWithStock = useMemo(() => {
    return products.filter((product) => product.quantidade_em_estoque > 0);
  }, [products]);

  const totalLabelsForSelection = useMemo(() => {
    return selectedProducts.reduce(
      (total, product) => total + product.quantidade_em_estoque,
      0
    );
  }, [selectedProducts]);

  // Listener para limpar seleção após impressão
  useEffect(() => {
    const handleLabelsPrinted = () => {
      clearSelection();
    };

    window.addEventListener("labelsPrinted", handleLabelsPrinted);

    return () => {
      window.removeEventListener("labelsPrinted", handleLabelsPrinted);
    };
  }, [clearSelection]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center space-y-4">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-muted-foreground">Carregando produtos...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <LuTags className="h-6 w-6" />
          <h1 className="text-3xl font-bold tracking-tight">
            Geração de Etiquetas
          </h1>
        </div>
        <p className="text-muted-foreground">
          Gere etiquetas para seus produtos individual ou em lote
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total de Produtos
            </CardTitle>
            <LuTags className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{products.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Com Estoque</CardTitle>
            <LuTags className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{productsWithStock.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Produtos Filtrados
            </CardTitle>
            <LuTags className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{filteredProductsCount}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Selecionados</CardTitle>
            <LuPrinter className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{selectedProducts.length}</div>
            {selectedProducts.length > 0 && (
              <p className="text-xs text-muted-foreground mt-1">
                {totalLabelsForSelection} etiquetas
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      <ProductFilters
        filters={filters}
        onFiltersChange={setFilters}
        totalProducts={products.length}
        filteredProducts={filteredProductsCount}
      />

      {selectedProducts.length > 0 && (
        <Card className="bg-blue-50 border-blue-200">
          <CardHeader>
            <CardTitle className="text-blue-900">Ações em Lote</CardTitle>
            <CardDescription className="text-blue-700">
              {selectedProducts.length} produtos selecionados (
              {totalLabelsForSelection} etiquetas)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-2">
              <Button
                onClick={handleOpenBulkDialog}
                className="flex items-center gap-2"
              >
                <LuPrinter className="h-4 w-4" />
                Gerar Etiquetas em Lote
              </Button>
              <Button variant="outline" onClick={clearSelection}>
                Limpar Seleção
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Lista de Produtos</CardTitle>
          <CardDescription>
            Selecione os produtos para gerar etiquetas ou use o botão individual
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ProductsTable
            products={products}
            filters={filters}
            isSelected={isSelected}
            isAllSelected={isAllSelected}
            onToggleProduct={toggleProduct}
            onToggleAll={toggleAll}
            onCleanupInvalidSelections={cleanupInvalidSelections}
          />
        </CardContent>
      </Card>

      <BulkLabelDialog
        isOpen={showBulkDialog}
        onClose={() => setShowBulkDialog(false)}
        selectedProducts={selectedProducts}
        onSuccess={handleBulkSuccess}
      />

      <Toaster
        position="top-right"
        toastOptions={{
          position: "top-right",
          duration: 4000,
          style: {
            background: "#363636",
            color: "#fff",
          },
          success: {
            duration: 3000,
            iconTheme: {
              primary: "#10b981",
              secondary: "#fff",
            },
          },
          error: {
            duration: 5000,
            iconTheme: {
              primary: "#ef4444",
              secondary: "#fff",
            },
          },
        }}
      />
    </div>
  );
}
