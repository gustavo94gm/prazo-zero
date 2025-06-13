"use client";

import { useState, useCallback } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { LuSearch, LuFilter, LuRotateCcw } from "react-icons/lu";
import {
  ProductFilter,
  ProductTableColumn,
  SortDirection,
} from "../types/label";

interface ProductFiltersProps {
  filters: ProductFilter;
  onFiltersChange: (filters: ProductFilter) => void;
  totalProducts: number;
  filteredProducts: number;
}

const statusOptions = [
  { value: "all", label: "Todos os status" },
  { value: "normal", label: "Normal" },
  { value: "near_expiration", label: "Próximo ao vencimento" },
  { value: "expired", label: "Vencido" },
];

const sortOptions = [
  { value: "nome_do_produto", label: "Nome do Produto" },
  { value: "data_de_cadastro", label: "Data de Cadastro" },
  { value: "data_de_validade_do_produto", label: "Data de Validade" },
  { value: "quantidade_em_estoque", label: "Estoque" },
  { value: "status", label: "Status" },
];

export function ProductFilters({
  filters,
  onFiltersChange,
  totalProducts,
  filteredProducts,
}: ProductFiltersProps) {
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

  const handleFilterChange = useCallback(
    (key: keyof ProductFilter, value: string | number) => {
      onFiltersChange({
        ...filters,
        [key]: value,
      });
    },
    [filters, onFiltersChange]
  );

  const handleResetFilters = useCallback(() => {
    onFiltersChange({
      search: "",
      status: "all",
      minStock: 0,
      maxStock: 1000,
      sortBy: "data_de_cadastro",
      sortDirection: "desc",
    });
    setShowAdvancedFilters(false);
  }, [onFiltersChange]);

  return (
    <Card>
      <CardContent className="p-6">
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <LuSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Buscar produtos..."
                value={filters.search}
                onChange={(e) => handleFilterChange("search", e.target.value)}
                className="pl-10"
              />
            </div>

            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
                className="flex items-center gap-2"
              >
                <LuFilter className="h-4 w-4" />
                Filtros
              </Button>

              <Button
                variant="outline"
                onClick={handleResetFilters}
                className="flex items-center gap-2"
              >
                <LuRotateCcw className="h-4 w-4" />
                Limpar
              </Button>
            </div>
          </div>

          {showAdvancedFilters && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pt-4 border-t">
              <div>
                <label className="text-sm font-medium mb-2 block">Status</label>
                <Select
                  value={filters.status}
                  onValueChange={(value: ProductFilter["status"]) =>
                    handleFilterChange("status", value)
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {statusOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">
                  Estoque Mínimo
                </label>
                <Input
                  type="number"
                  min="0"
                  value={filters.minStock}
                  onChange={(e) =>
                    handleFilterChange(
                      "minStock",
                      parseInt(e.target.value) || 0
                    )
                  }
                />
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">
                  Estoque Máximo
                </label>
                <Input
                  type="number"
                  min="0"
                  value={filters.maxStock}
                  onChange={(e) =>
                    handleFilterChange(
                      "maxStock",
                      parseInt(e.target.value) || 1000
                    )
                  }
                />
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">
                  Ordenar por
                </label>
                <div className="flex gap-2">
                  <Select
                    value={filters.sortBy}
                    onValueChange={(value: ProductTableColumn) =>
                      handleFilterChange("sortBy", value)
                    }
                  >
                    <SelectTrigger className="flex-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {sortOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Select
                    value={filters.sortDirection}
                    onValueChange={(value: SortDirection) =>
                      handleFilterChange("sortDirection", value)
                    }
                  >
                    <SelectTrigger className="w-24">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="asc">↑ Asc</SelectItem>
                      <SelectItem value="desc">↓ Desc</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          )}

          <div className="flex justify-between items-center text-sm text-muted-foreground">
            <span>
              Mostrando {filteredProducts} de {totalProducts} produtos
            </span>
            {filteredProducts !== totalProducts && (
              <span className="text-blue-600">
                {totalProducts - filteredProducts} produtos filtrados
              </span>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
