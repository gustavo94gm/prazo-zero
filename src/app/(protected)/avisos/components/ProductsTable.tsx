import React, { useState } from "react";
import { ProductStatusBadge } from "@/app/(protected)/avisos/components/ProductStatusBadge";
import { formatDateBR } from "@/utils/dateUtils";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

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

interface ProductsTableProps {
  products: ProductWithStatus[];
  isLoading: boolean;
  onProductSelect: (product: ProductWithStatus) => void;
}

export function ProductsTable({
  products,
  isLoading,
  onProductSelect,
}: ProductsTableProps) {
  const [expandedProductId, setExpandedProductId] = useState<number | null>(
    null
  );

  const handleRowClick = (product: ProductWithStatus) => {
    if (expandedProductId === product.id) {
      setExpandedProductId(null);
    } else {
      setExpandedProductId(product.id);
      onProductSelect(product);
    }
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6 flex justify-center items-center min-h-[200px]">
        <div className="flex flex-col items-center">
          <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="mt-4 text-gray-700">Carregando produtos...</p>
        </div>
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6 text-center">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-12 w-12 mx-auto text-gray-400"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M12 14a7 7 0 110-14 7 7 0 010 14z"
          />
        </svg>
        <h3 className="mt-2 text-lg font-medium text-gray-900">
          Nenhum produto encontrado
        </h3>
        <p className="mt-1 text-gray-500">
          Não encontramos produtos que correspondam aos seus critérios de
          filtragem.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white shadow-md rounded-lg overflow-hidden">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="bg-gray-50">
              <TableHead className="uppercase">Produto</TableHead>
              <TableHead className="uppercase">Validade</TableHead>
              <TableHead className="uppercase">Lote</TableHead>
              <TableHead className="uppercase">Estoque</TableHead>
              <TableHead className="uppercase">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {products.map((product) => (
              <React.Fragment key={product.id}>
                <TableRow 
                  className={`cursor-pointer ${
                    expandedProductId === product.id ? "bg-indigo-50" : ""
                  }`}
                  onClick={() => handleRowClick(product)}
                >
                  <TableCell>
                    <div className="flex items-center">
                      <div>
                        <div className="font-medium text-gray-900">
                          {product.nome_do_produto}
                        </div>
                        <div className="text-xs text-gray-500">
                          EAN: {product.ean || "N/A"}
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-gray-900">
                      {formatDateBR(product.data_de_validade_do_produto)}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-gray-900">
                      {product.lote_do_produto || "N/A"}
                    </div>
                  </TableCell>
                  <TableCell className="text-gray-900">
                    {product.quantidade_em_estoque}
                  </TableCell>
                  <TableCell>
                    <ProductStatusBadge
                      status={product.status}
                      daysUntilExpiration={product.daysUntilExpiration}
                    />
                  </TableCell>
                </TableRow>
                {expandedProductId === product.id && (
                  <TableRow className="bg-gray-50">
                    <TableCell colSpan={5}>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                        <div>
                          <h4 className="font-semibold text-gray-700 mb-2">
                            Detalhes do Produto
                          </h4>
                          <p>
                            <span className="font-medium text-gray-600">
                              ID:
                            </span>{" "}
                            {product.id}
                          </p>
                          <p>
                            <span className="font-medium text-gray-600">
                              Nome:
                            </span>{" "}
                            {product.nome_do_produto}
                          </p>
                          <p>
                            <span className="font-medium text-gray-600">
                              EAN:
                            </span>{" "}
                            {product.ean || "N/A"}
                          </p>
                          <p>
                            <span className="font-medium text-gray-600">
                              Peso:
                            </span>{" "}
                            {product.peso_do_produto || "N/A"} kg
                          </p>
                          <p>
                            <span className="font-medium text-gray-600">
                              Data de Cadastro:
                            </span>{" "}
                            {formatDateBR(product.data_de_cadastro)}
                          </p>
                        </div>
                        <div>
                          <h4 className="font-semibold text-gray-700 mb-2">
                            Informações de Estoque
                          </h4>
                          <p>
                            <span className="font-medium text-gray-600">
                              Lote:
                            </span>{" "}
                            {product.lote_do_produto || "N/A"}
                          </p>
                          <p>
                            <span className="font-medium text-gray-600">
                              Quantidade em Estoque:
                            </span>{" "}
                            {product.quantidade_em_estoque}
                          </p>
                          <p>
                            <span className="font-medium text-gray-600">
                              Data de Validade:
                            </span>{" "}
                            {formatDateBR(product.data_de_validade_do_produto)}
                          </p>
                          <p className="mt-2">
                            <span
                              className={`inline-block px-3 py-1 rounded-full text-sm font-medium 
                                ${
                                  product.status === "normal"
                                    ? "bg-green-100 text-green-800"
                                    : product.status === "near_expiration"
                                    ? "bg-yellow-100 text-yellow-800"
                                    : "bg-red-100 text-red-800"
                                }`}
                            >
                              {product.status === "normal"
                                ? `${product.daysUntilExpiration} dias até vencer`
                                : product.status === "near_expiration"
                                ? `Vence em ${product.daysUntilExpiration} dias`
                                : `Vencido há ${Math.abs(
                                    product.daysUntilExpiration || 0
                                  )} dias`}
                            </span>
                          </p>
                        </div>
                      </div>
                      <div className="mt-4 flex space-x-2 justify-end">
                        <button
                          className="px-4 py-2 bg-white border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                          onClick={(e) => {
                            e.stopPropagation();
                            setExpandedProductId(null);
                          }}
                        >
                          Fechar
                        </button>
                      </div>
                    </TableCell>
                  </TableRow>
                )}
              </React.Fragment>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
