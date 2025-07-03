"use client";

import { useMemo, useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { LuPrinter, LuPackage } from "react-icons/lu";
import { ProductWithStatus } from "@/store/useProductStore";
import { ProductFilter } from "../types/label";
import { useLabelGeneration } from "../hooks/useLabelGeneration";
import { SingleProductLabelDialog } from "./SingleProductLabelDialog";

interface ProductsTableProps {
  products: ProductWithStatus[];
  filters: ProductFilter;
  isSelected: (productId: number) => boolean;
  isAllSelected: (products: ProductWithStatus[]) => boolean;
  onToggleProduct: (productId: number) => void;
  onToggleAll: (products: ProductWithStatus[]) => void;
  onCleanupInvalidSelections: (validProducts: ProductWithStatus[]) => void;
}

export function ProductsTable({
  products,
  filters,
  isSelected,
  isAllSelected,
  onToggleProduct,
  onToggleAll,
  onCleanupInvalidSelections,
}: ProductsTableProps) {
  const [selectedProduct, setSelectedProduct] =
    useState<ProductWithStatus | null>(null);
  const [showSingleProductDialog, setShowSingleProductDialog] = useState(false);

  const { generateSingleProductLabels, isGenerating } = useLabelGeneration();

  const filteredAndSortedProducts = useMemo(() => {
    let filtered = products;

    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(
        (product) =>
          product.nome_do_produto?.toLowerCase().includes(searchLower) ||
          product.ean?.toLowerCase().includes(searchLower) ||
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          ((product as any).lote_do_produto || product.lote)
            ?.toLowerCase()
            .includes(searchLower)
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

    filtered.sort((a, b) => {
      const aValue = a[filters.sortBy];
      const bValue = b[filters.sortBy];

      if (aValue === undefined || aValue === null) return 1;
      if (bValue === undefined || bValue === null) return -1;

      let comparison = 0;
      if (typeof aValue === "string" && typeof bValue === "string") {
        comparison = aValue.localeCompare(bValue);
      } else if (typeof aValue === "number" && typeof bValue === "number") {
        comparison = aValue - bValue;
      } else {
        comparison = String(aValue).localeCompare(String(bValue));
      }

      return filters.sortDirection === "desc" ? -comparison : comparison;
    });

    return filtered;
  }, [products, filters]);

  // Cleanup invalid selections when filtered products change
  useEffect(() => {
    const validProducts = filteredAndSortedProducts;
    onCleanupInvalidSelections(validProducts);
  }, [filteredAndSortedProducts, onCleanupInvalidSelections]);

  const handleSelectAll = () => {
    onToggleAll(filteredAndSortedProducts);
  };

  const handleSelectProduct = (productId: number) => {
    onToggleProduct(productId);
  };

  const handleGenerateLabels = (product: ProductWithStatus) => {
    setSelectedProduct(product);
    setShowSingleProductDialog(true);
  };

  const handleConfirmGeneration = (
    product: ProductWithStatus,
    quantity: number
  ) => {
    const productWithQuantity = {
      ...product,
      labelQuantity: quantity,
    };
    generateSingleProductLabels(productWithQuantity);
  };

  const handleCloseSingleProductDialog = () => {
    setShowSingleProductDialog(false);
    setSelectedProduct(null);
  };

  const getStatusBadge = (status: ProductWithStatus["status"]) => {
    switch (status) {
      case "expired":
        return (
          <Badge variant="destructive" className="text-xs">
            Vencido
          </Badge>
        );
      case "near_expiration":
        return (
          <Badge variant="warning" className="text-xs">
            Próximo ao vencimento
          </Badge>
        );
      default:
        return (
          <Badge variant="default" className="text-xs">
            Normal
          </Badge>
        );
    }
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return "-";
    try {
      return new Date(dateString).toLocaleDateString("pt-BR");
    } catch {
      return "-";
    }
  };

  if (filteredAndSortedProducts.length === 0) {
    return (
      <div className="text-center py-12">
        <LuPackage className="mx-auto h-12 w-12 text-gray-400" />
        <h3 className="mt-2 text-sm font-semibold text-gray-900">
          Nenhum produto encontrado
        </h3>
        <p className="mt-1 text-sm text-gray-500">
          Tente ajustar os filtros ou adicionar novos produtos.
        </p>
      </div>
    );
  }

  return (
    <div className="border rounded-lg">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-12">
              <Checkbox
                checked={isAllSelected(filteredAndSortedProducts)}
                onCheckedChange={handleSelectAll}
                aria-label="Selecionar todos"
              />
            </TableHead>
            <TableHead>Produto</TableHead>
            <TableHead>EAN</TableHead>
            <TableHead>Lote</TableHead>
            <TableHead className="text-center">Estoque</TableHead>
            <TableHead>Validade</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-center">Ações</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filteredAndSortedProducts.map((product) => (
            <TableRow key={product.id}>
              <TableCell>
                <Checkbox
                  checked={isSelected(product.id)}
                  onCheckedChange={() => handleSelectProduct(product.id)}
                  aria-label={`Selecionar ${product.nome_do_produto}`}
                />
              </TableCell>
              <TableCell>
                <div className="font-medium">{product.nome_do_produto}</div>
              </TableCell>
              <TableCell className="font-mono text-sm">
                {product.ean || "-"}
              </TableCell>
              <TableCell className="font-mono text-sm">
                {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                {(product as any).lote_do_produto || product.lote || "-"}
              </TableCell>
              <TableCell className="text-center">
                <Badge variant="default" className="font-mono">
                  {product.quantidade_em_estoque}
                </Badge>
              </TableCell>
              <TableCell>
                {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                {formatDate(
                  (product as any).data_de_validade_do_produto ||
                    product.data_de_validade ||
                    ""
                )}
              </TableCell>
              <TableCell>{getStatusBadge(product.status)}</TableCell>
              <TableCell className="text-center">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleGenerateLabels(product)}
                  // eslint-disable-next-line @typescript-eslint/no-explicit-any
                  disabled={
                    isGenerating ||
                    !((product as any).lote_do_produto || product.lote)
                  }
                  className="flex items-center gap-2"
                >
                  <LuPrinter className="h-4 w-4" />
                  Gerar Etiquetas
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <SingleProductLabelDialog
        isOpen={showSingleProductDialog}
        onClose={handleCloseSingleProductDialog}
        product={selectedProduct}
        onConfirm={handleConfirmGeneration}
      />
    </div>
  );
}
