import React from "react";
import { formatDateBR } from "@/utils/dateUtils";
import { ProductStatusBadge } from "@/app/(protected)/avisos/components/ProductStatusBadge";

interface ProductWithStatus {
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
}

interface ProductDetailProps {
  product: ProductWithStatus | null;
  onClose: () => void;
}

export function ProductDetail({ product, onClose }: ProductDetailProps) {
  if (!product) {
    return null;
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="px-6 py-4 border-b flex justify-between items-center">
          <h3 className="text-lg font-medium text-gray-900">
            Detalhes do Produto
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-500"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        <div className="px-6 py-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                {product.nome_do_produto}
              </h2>
              <p className="text-sm text-gray-500">ID: {product.id}</p>
            </div>
            <ProductStatusBadge
              status={product.status}
              daysUntilExpiration={product.daysUntilExpiration}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium text-gray-700 mb-2">
                Informações Gerais
              </h4>
              <div className="space-y-2">
                <div className="flex justify-between border-b border-gray-200 pb-2">
                  <span className="text-gray-600">EAN</span>
                  <span className="font-medium">{product.ean || "N/A"}</span>
                </div>
                <div className="flex justify-between border-b border-gray-200 pb-2">
                  <span className="text-gray-600">Peso</span>
                  <span className="font-medium">
                    {product.peso_do_produto || "N/A"} kg
                  </span>
                </div>
                <div className="flex justify-between border-b border-gray-200 pb-2">
                  <span className="text-gray-600">Data de Cadastro</span>
                  <span className="font-medium">
                    {formatDateBR(product.data_de_cadastro)}
                  </span>
                </div>
              </div>
            </div>

            <div>
              <h4 className="font-medium text-gray-700 mb-2">
                Informações de Estoque
              </h4>
              <div className="space-y-2">
                <div className="flex justify-between border-b border-gray-200 pb-2">
                  <span className="text-gray-600">Lote</span>
                  <span className="font-medium">
                    {product.lote || "N/A"} {/* Campo atualizado */}
                  </span>
                </div>
                <div className="flex justify-between border-b border-gray-200 pb-2">
                  <span className="text-gray-600">Quantidade em Estoque</span>
                  <span className="font-medium">
                    {product.quantidade_em_estoque}
                  </span>
                </div>
                <div className="flex justify-between border-b border-gray-200 pb-2">
                  <span className="text-gray-600">Data de Validade</span>
                  <span className="font-medium">
                    {formatDateBR(product.data_de_validade)}{" "}
                    {/* Campo atualizado */}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Status de Validade</span>
                  <span
                    className={`font-medium ${
                      product.status === "expired"
                        ? "text-red-600"
                        : product.status === "near_expiration"
                          ? "text-yellow-600"
                          : "text-green-600"
                    }`}
                  >
                    {product.status === "expired"
                      ? `Vencido há ${Math.abs(
                          product.daysUntilExpiration || 0
                        )} dias`
                      : product.status === "near_expiration"
                        ? `Vence em ${product.daysUntilExpiration} dias`
                        : `Vence em ${product.daysUntilExpiration} dias`}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
