"use client";

import { useState, useEffect } from "react";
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
import { LuPrinter, LuPackage } from "react-icons/lu";
import { ProductWithStatus } from "@/store/useProductStore";

interface SingleProductLabelDialogProps {
  isOpen: boolean;
  onClose: () => void;
  product: ProductWithStatus | null;
  onConfirm: (product: ProductWithStatus, quantity: number) => void;
}

export function SingleProductLabelDialog({
  isOpen,
  onClose,
  product,
  onConfirm,
}: SingleProductLabelDialogProps) {
  const [quantity, setQuantity] = useState<number>(1);

  // Ajustar quantidade inicial baseada no estoque disponível
  useEffect(() => {
    if (product && isOpen) {
      const initialQuantity = Math.min(1, product.quantidade_em_estoque);
      setQuantity(initialQuantity > 0 ? initialQuantity : 1);
    }
  }, [product, isOpen]);

  const handleClose = () => {
    setQuantity(1);
    onClose();
  };

  const handleConfirm = () => {
    if (product && quantity > 0 && quantity <= product.quantidade_em_estoque) {
      onConfirm(product, quantity);
      handleClose();
    }
  };

  const handlePrintAll = () => {
    if (product && product.quantidade_em_estoque > 0) {
      onConfirm(product, product.quantidade_em_estoque);
      handleClose();
    }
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

  if (!product) return null;

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader className="flex-shrink-0">
          <DialogTitle className="flex items-center gap-2">
            <LuPrinter className="h-5 w-5" />
            Gerar Etiquetas
          </DialogTitle>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto space-y-4">
          <div className="p-4 bg-gray-50 rounded-lg">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h3 className="font-medium text-gray-900">
                  {product.nome_do_produto}
                </h3>
                <p className="text-sm text-gray-600 mt-1">
                  Lote: {product.lote_do_produto || "Não informado"}
                </p>
                <div className="flex items-center gap-2 mt-2">
                  <Badge variant="default" className="font-mono">
                    Estoque: {product.quantidade_em_estoque}
                  </Badge>
                  {getStatusBadge(product.status)}
                </div>
              </div>
            </div>
          </div>

          {!product.lote_do_produto && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
              <div className="flex items-start">
                <div className="text-red-600 mr-2">⚠️</div>
                <div>
                  <p className="text-sm font-medium text-red-800">
                    Produto sem lote
                  </p>
                  <p className="text-sm text-red-700">
                    Este produto não possui lote definido e não pode ser
                    impresso.
                  </p>
                </div>
              </div>
            </div>
          )}

          {product.lote_do_produto && (
            <div className="space-y-3">
              <div>
                <label className="text-sm font-medium text-gray-900 block mb-2">
                  Quantidade de etiquetas
                </label>
                <div className="flex items-center gap-2">
                  <Input
                    type="number"
                    min="1"
                    max={product.quantidade_em_estoque}
                    value={quantity}
                    onChange={(e) => {
                      const value = parseInt(e.target.value) || 1;
                      const maxAllowed = product.quantidade_em_estoque;
                      setQuantity(Math.max(1, Math.min(value, maxAllowed)));
                    }}
                    className="flex-1"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setQuantity(product.quantidade_em_estoque)}
                    className="flex items-center gap-1"
                  >
                    <LuPackage className="h-3 w-3" />
                    Máximo
                  </Button>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Máximo permitido: {product.quantidade_em_estoque} (baseado no
                  estoque disponível)
                </p>
              </div>

              <div className="p-3 bg-blue-50 rounded-lg">
                <p className="text-sm text-blue-800">
                  <span className="font-medium">Será impresso:</span> {quantity}{" "}
                  etiqueta{quantity !== 1 ? "s" : ""} para o produto{" "}
                  {product.nome_do_produto}
                </p>
              </div>

              {quantity > product.quantidade_em_estoque && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                  <div className="flex items-start">
                    <div className="text-red-600 mr-2">⚠️</div>
                    <div>
                      <p className="text-sm font-medium text-red-800">
                        Quantidade excede o estoque
                      </p>
                      <p className="text-sm text-red-700">
                        Você só pode imprimir até{" "}
                        {product.quantidade_em_estoque} etiquetas (estoque
                        disponível).
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <DialogFooter className="flex-shrink-0 mt-4 flex flex-col sm:flex-row gap-2">
          <Button
            variant="outline"
            onClick={handleClose}
            className="w-full sm:w-auto"
          >
            Cancelar
          </Button>
          {product.lote_do_produto && (
            <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
              <Button
                variant="outline"
                onClick={handlePrintAll}
                className="flex items-center justify-center gap-2 w-full sm:w-auto"
              >
                <LuPackage className="h-4 w-4" />
                Todas ({product.quantidade_em_estoque})
              </Button>
              <Button
                onClick={handleConfirm}
                disabled={
                  quantity <= 0 || quantity > product.quantidade_em_estoque
                }
                className="flex items-center justify-center gap-2 w-full sm:w-auto"
              >
                <LuPrinter className="h-4 w-4" />
                Gerar {quantity}
              </Button>
            </div>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
