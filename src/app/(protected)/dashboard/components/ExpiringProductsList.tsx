"use client";

import React from "react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { LuTriangle, LuClock, LuCheck } from "react-icons/lu";

interface ProductWithStatus {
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
}

interface ExpiringProductsListProps {
  products: ProductWithStatus[];
  limit?: number;
  showExpired?: boolean;
}

export function ExpiringProductsList({
  products,
  limit = 5,
  showExpired = false,
}: ExpiringProductsListProps) {
  // Ordenar produtos por dias até a validade (do mais crítico ao menos crítico)
  const sortedProducts = [...products]
    .sort((a, b) => {
      return (a.daysUntilExpiration || 0) - (b.daysUntilExpiration || 0);
    })
    .slice(0, limit);

  function formatDateBR(dateString: string) {
    try {
      const date = new Date(dateString);
      return format(date, "dd/MM/yyyy", {
        locale: ptBR,
      });
    } catch (error) {
      console.error("Erro ao formatar data:", error);
      return dateString;
    }
  }

  return (
    <div className="bg-white shadow-md rounded-lg p-6">
      <h2 className="text-lg font-semibold text-gray-800 mb-4">
        {showExpired
          ? "Produtos Críticos (Vencidos e Próximos do Vencimento)"
          : "Produtos que Vencem em Breve"}
      </h2>

      {sortedProducts.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-6 text-center">
          <LuCheck className="w-12 h-12 text-green-500 mb-2" />
          <p className="text-gray-500">
            {showExpired
              ? "Não há produtos vencidos ou próximos do vencimento."
              : "Todos os produtos estão com prazo de validade adequado!"}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {sortedProducts.map((product) => (
            <div
              key={product.id}
              className={`border rounded-lg p-4 ${
                product.status === "expired"
                  ? "border-red-200 bg-red-50"
                  : "border-yellow-200 bg-yellow-50"
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-3">
                  {product.status === "expired" ? (
                    <LuTriangle className="w-5 h-5 text-red-600 mt-1" />
                  ) : (
                    <LuClock className="w-5 h-5 text-yellow-600 mt-1" />
                  )}
                  <div>
                    <h3 className="font-medium text-gray-900">
                      {product.nome_do_produto}
                    </h3>
                    <div className="text-xs text-gray-500 mt-1">
                      <span className="inline-block mr-3">
                        Lote: {product.lote_do_produto || "N/A"}
                      </span>
                      <span className="inline-block">
                        Estoque: {product.quantidade_em_estoque}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-gray-500">
                    Vencimento:{" "}
                    {formatDateBR(product.data_de_validade_do_produto)}
                  </div>
                  <div
                    className={`mt-1 text-xs font-medium px-2 py-1 rounded-full inline-block ${
                      product.status === "expired"
                        ? "bg-red-200 text-red-800"
                        : "bg-yellow-200 text-yellow-800"
                    }`}
                  >
                    {product.status === "expired"
                      ? `Vencido há ${Math.abs(
                          product.daysUntilExpiration || 0
                        )} dias`
                      : `Vence em ${product.daysUntilExpiration} dias`}
                  </div>
                </div>
              </div>
            </div>
          ))}

          {products.length > limit && (
            <div className="text-center mt-2">
              <button className="text-indigo-600 text-sm font-medium hover:text-indigo-800">
                Ver todos os {products.length} produtos
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
