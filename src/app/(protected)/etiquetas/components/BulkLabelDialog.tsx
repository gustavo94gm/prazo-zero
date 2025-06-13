"use client";

import { useState, useMemo, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { LuPrinter, LuLayers, LuSheet } from "react-icons/lu";
import { ProductWithStatus } from "@/store/useProductStore";
import { useLabelGeneration } from "../hooks/useLabelGeneration";
import { ProductWithQuantity } from "../types/label";

interface BulkLabelDialogProps {
  isOpen: boolean;
  onClose: () => void;
  selectedProducts: ProductWithStatus[];
  onSuccess?: () => void;
}

export function BulkLabelDialog({
  isOpen,
  onClose,
  selectedProducts,
  onSuccess,
}: BulkLabelDialogProps) {
  const [customQuantities, setCustomQuantities] = useState<
    Record<number, number>
  >({});
  const [separateByProduct, setSeparateByProduct] = useState(false);
  const { generateLabels, isGenerating } = useLabelGeneration();

  // Ajustar quantidades automaticamente quando o diálogo abrir
  useEffect(() => {
    if (isOpen && selectedProducts.length > 0) {
      const adjustedQuantities: Record<number, number> = {};
      selectedProducts.forEach((product) => {
        const defaultQuantity = product.quantidade_em_estoque;
        const maxAllowed = product.quantidade_em_estoque;
        adjustedQuantities[product.id] = Math.min(defaultQuantity, maxAllowed);
      });
      setCustomQuantities(adjustedQuantities);
    }
  }, [isOpen, selectedProducts]);

  const productsWithQuantities: ProductWithQuantity[] = useMemo(() => {
    return selectedProducts.map((product) => ({
      ...product,
      labelQuantity:
        customQuantities[product.id] ?? product.quantidade_em_estoque,
    }));
  }, [selectedProducts, customQuantities]);

  const totalLabels = useMemo(() => {
    return productsWithQuantities.reduce(
      (total, product) => total + product.labelQuantity,
      0
    );
  }, [productsWithQuantities]);

  const handleQuantityChange = (productId: number, quantity: number) => {
    const product = selectedProducts.find((p) => p.id === productId);
    const maxAllowed = product ? product.quantidade_em_estoque : 0;

    setCustomQuantities((prev) => ({
      ...prev,
      [productId]: Math.max(0, Math.min(quantity, maxAllowed)),
    }));
  };

  const handleGenerateLabels = async () => {
    const validProducts = productsWithQuantities.filter(
      (product) => product.labelQuantity > 0 && product.lote_do_produto
    );

    if (validProducts.length === 0) {
      return;
    }

    generateLabels(validProducts, {
      customQuantities,
      separateByProduct,
    });

    if (onSuccess) {
      onSuccess();
    }

    onClose();
  };

  const handleClose = () => {
    setCustomQuantities({});
    setSeparateByProduct(false);
    onClose();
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

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-hidden flex flex-col">
        <DialogHeader className="flex-shrink-0">
          <DialogTitle>Gerar Etiquetas em Lote</DialogTitle>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto">
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
              <div>
                <h3 className="font-medium text-blue-900">
                  {selectedProducts.length} produtos selecionados
                </h3>
                <p className="text-sm text-blue-700">
                  Total de etiquetas: {totalLabels}
                </p>
                <div className="flex items-center gap-2 mt-2">
                  {separateByProduct ? (
                    <>
                      <LuSheet className="h-3 w-3 text-green-600" />
                      <span className="text-xs text-green-700">
                        Modo: Separado por produto
                      </span>
                    </>
                  ) : (
                    <>
                      <LuLayers className="h-3 w-3 text-blue-600" />
                      <span className="text-xs text-blue-700">
                        Modo: Impressão contínua
                      </span>
                    </>
                  )}
                </div>
              </div>
              <Badge variant="default" className="text-lg px-3 py-1">
                {totalLabels}
              </Badge>
            </div>

            <div className="p-4 bg-gray-50 rounded-lg space-y-4">
              <div>
                <h3 className="text-sm font-medium text-gray-900 mb-3">
                  Modo de Impressão
                </h3>
                <div className="space-y-3">
                  <div
                    className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                      !separateByProduct
                        ? "border-blue-500 bg-blue-50 ring-1 ring-blue-500"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                    onClick={() => setSeparateByProduct(false)}
                  >
                    <div className="flex items-start space-x-3">
                      <div
                        className={`w-4 h-4 rounded-full border-2 mt-0.5 ${
                          !separateByProduct
                            ? "border-blue-500 bg-blue-500"
                            : "border-gray-300"
                        }`}
                      >
                        {!separateByProduct && (
                          <div className="w-2 h-2 bg-white rounded-full m-0.5"></div>
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <LuLayers className="h-4 w-4 text-blue-600" />
                          <span className="font-medium text-sm">
                            Impressão Contínua
                          </span>
                        </div>
                        <p className="text-xs text-gray-600 mt-1">
                          Todas as etiquetas serão impressas de forma sequencial
                          em uma única operação.
                          <span className="font-medium">
                            {" "}
                            Recomendado para a maioria dos casos.
                          </span>
                        </p>
                      </div>
                    </div>
                  </div>

                  <div
                    className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                      separateByProduct
                        ? "border-blue-500 bg-blue-50 ring-1 ring-blue-500"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                    onClick={() => setSeparateByProduct(true)}
                  >
                    <div className="flex items-start space-x-3">
                      <div
                        className={`w-4 h-4 rounded-full border-2 mt-0.5 ${
                          separateByProduct
                            ? "border-blue-500 bg-blue-500"
                            : "border-gray-300"
                        }`}
                      >
                        {separateByProduct && (
                          <div className="w-2 h-2 bg-white rounded-full m-0.5"></div>
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <LuSheet className="h-4 w-4 text-green-600" />
                          <span className="font-medium text-sm">
                            Separar por Produto
                          </span>
                        </div>
                        <p className="text-xs text-gray-600 mt-1">
                          Cada produto será impresso em uma página separada.
                          <span className="font-medium">
                            {" "}
                            Útil para organização e controle individual.
                          </span>
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="border rounded-lg">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Produto</TableHead>
                    <TableHead>Lote</TableHead>
                    <TableHead className="text-center">Estoque</TableHead>
                    <TableHead className="text-center">Quantidade</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {selectedProducts.map((product) => {
                    const currentQuantity =
                      customQuantities[product.id] ??
                      product.quantidade_em_estoque;
                    const hasLote = Boolean(product.lote_do_produto);
                    const exceedsStock =
                      currentQuantity > product.quantidade_em_estoque;

                    let rowClassName = "";
                    if (!hasLote) {
                      rowClassName = "bg-red-50";
                    } else if (exceedsStock) {
                      rowClassName = "bg-yellow-50 border-yellow-200";
                    }

                    return (
                      <TableRow key={product.id} className={rowClassName}>
                        <TableCell>
                          <div className="font-medium">
                            {product.nome_do_produto}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            ID: {product.id}
                          </div>
                          {!hasLote && (
                            <div className="text-xs text-red-600 mt-1">
                              ⚠️ Produto sem lote - não será impresso
                            </div>
                          )}
                          {hasLote && exceedsStock && (
                            <div className="text-xs text-yellow-700 mt-1">
                              ⚠️ Quantidade limitada ao estoque (
                              {product.quantidade_em_estoque})
                            </div>
                          )}
                        </TableCell>
                        <TableCell className="font-mono text-sm">
                          {product.lote_do_produto || "-"}
                        </TableCell>
                        <TableCell className="text-center">
                          <Badge variant="default" className="font-mono">
                            {product.quantidade_em_estoque}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-center">
                          <Input
                            type="number"
                            min="0"
                            max={product.quantidade_em_estoque}
                            value={currentQuantity}
                            onChange={(e) => {
                              const value = parseInt(e.target.value) || 0;
                              const maxAllowed = product.quantidade_em_estoque;
                              handleQuantityChange(
                                product.id,
                                Math.max(0, Math.min(value, maxAllowed))
                              );
                            }}
                            className="w-20 text-center"
                            disabled={!hasLote}
                          />
                        </TableCell>
                        <TableCell>{getStatusBadge(product.status)}</TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>

            {productsWithQuantities.some((p) => !p.lote_do_produto) && (
              <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                <div className="flex items-start">
                  <div className="text-yellow-600 mr-2">⚠️</div>
                  <div>
                    <p className="text-sm font-medium text-yellow-800">
                      Atenção: Produtos sem lote
                    </p>
                    <p className="text-sm text-yellow-700">
                      Alguns produtos não possuem lote definido e não serão
                      incluídos na impressão.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {productsWithQuantities.some((p) => {
              const customQty =
                customQuantities[p.id] ?? p.quantidade_em_estoque;
              return customQty > p.quantidade_em_estoque;
            }) && (
              <div className="p-3 bg-orange-50 border border-orange-200 rounded-lg">
                <div className="flex items-start">
                  <div className="text-orange-600 mr-2">📦</div>
                  <div>
                    <p className="text-sm font-medium text-orange-800">
                      Quantidades ajustadas automaticamente
                    </p>
                    <p className="text-sm text-orange-700">
                      As quantidades de alguns produtos foram limitadas ao
                      estoque disponível.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        <DialogFooter className="flex-shrink-0 mt-4">
          <Button
            variant="outline"
            onClick={handleClose}
            disabled={isGenerating}
          >
            Cancelar
          </Button>
          <Button
            onClick={handleGenerateLabels}
            disabled={isGenerating || totalLabels === 0}
            className="flex items-center gap-2"
          >
            {isGenerating ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Gerando...
              </>
            ) : (
              <>
                <LuPrinter className="h-4 w-4" />
                Gerar {totalLabels} Etiquetas
                {separateByProduct && (
                  <span className="text-xs opacity-80">(Separado)</span>
                )}
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
