import { Input } from "@/components/ui/input";
import React, { useState } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { LuArrowDown, LuArrowUp } from "react-icons/lu";

export type FilterOptions = {
  status: "all" | "normal" | "near_expiration" | "expired";
  sortBy: "name" | "expiration_date" | "stock";
  sortOrder: "asc" | "desc";
  search: string;
};

interface ProductFiltersProps {
  filters: FilterOptions;
  onFilterChange: (filters: FilterOptions) => void;
  alertDays: number;
  onAlertDaysChange: (days: number) => void;
}

export function ProductFilters({
  filters,
  onFilterChange,
  alertDays,
  onAlertDaysChange,
}: ProductFiltersProps) {
  const [isAdvancedFiltersOpen, setIsAdvancedFiltersOpen] = useState(false);

  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onFilterChange({
      ...filters,
      status: e.target.value as FilterOptions["status"],
    });
  };

  // Não precisamos mais desses manipuladores, pois usaremos o onValueChange diretamente no componente Select

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onFilterChange({
      ...filters,
      search: e.target.value,
    });
  };

  const handleAlertDaysChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value);
    if (!isNaN(value) && value > 0) {
      onAlertDaysChange(value);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-4 mb-6 border border-gray-200">
      <div className="flex flex-col md:flex-row gap-4 mb-4">
        <div className="flex-grow">
          <label
            htmlFor="search"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Buscar produto
          </label>
          <Input
            type="text"
            id="search"
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none"
            placeholder="Nome do produto, lote, EAN..."
            value={filters.search}
            onChange={handleSearchChange}
          />
        </div>
        <div className="md:w-1/4">
          <label
            htmlFor="status"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Status
          </label>
            <Select
            value={filters.status}
            onValueChange={(value) => 
              onFilterChange({
              ...filters,
              status: value as FilterOptions["status"],
              })
            }
            >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Selecione o status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              <SelectItem value="normal">Normais</SelectItem>
              <SelectItem value="near_expiration">Próximos ao Vencimento</SelectItem>
              <SelectItem value="expired">Vencidos</SelectItem>
            </SelectContent>
            </Select>
        </div>
      </div>

      <div className="flex justify-between items-center mt-2">
        <Button
          variant="outline"
          onClick={() => setIsAdvancedFiltersOpen(!isAdvancedFiltersOpen)}
          className="text-sm text-emerald-600 hover:text-emerald-800 flex items-center"
        >
          {isAdvancedFiltersOpen ? (
            <>
              <span className="mr-1">Ocultar filtros avançados</span>
              <LuArrowUp />
            </>
          ) : (
            <>
              <span className="mr-1">Mostrar filtros avançados</span>
              <LuArrowDown />
            </>
          )}
        </Button>
      </div>

      {isAdvancedFiltersOpen && (
        <div className="mt-4 border-t pt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <Label
              htmlFor="sortBy"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Ordenar por
            </Label>
            <Select
              value={filters.sortBy}
              onValueChange={(value) => 
                onFilterChange({
                ...filters,
                sortBy: value as FilterOptions["sortBy"],
                })
              }
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Ordenar por" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="name">Nome</SelectItem>
                <SelectItem value="expiration_date">Data de Validade</SelectItem>
                <SelectItem value="stock">Quantidade em Estoque</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label
              htmlFor="sortOrder"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Ordem
            </Label>
            <Select
              value={filters.sortOrder}
              onValueChange={(value) => 
                onFilterChange({
                ...filters,
                sortOrder: value as FilterOptions["sortOrder"],
                })
              }
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Ordem" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="asc">Crescente</SelectItem>
                <SelectItem value="desc">Decrescente</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label
              htmlFor="alertDays"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Dias para alertar
            </Label>
            <Input
              type="number"
              id="alertDays"
              min="1"
              max="365"
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none"
              value={alertDays}
              onChange={handleAlertDaysChange}
            />
            <p className="mt-1 text-xs text-gray-500">
              Produtos com validade até {alertDays} dias serão marcados como
              próximos ao vencimento
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
