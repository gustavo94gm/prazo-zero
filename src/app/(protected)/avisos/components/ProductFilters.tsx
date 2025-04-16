import React, { useState } from "react";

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

  const handleSortByChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onFilterChange({
      ...filters,
      sortBy: e.target.value as FilterOptions["sortBy"],
    });
  };

  const handleSortOrderChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onFilterChange({
      ...filters,
      sortOrder: e.target.value as FilterOptions["sortOrder"],
    });
  };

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
          <input
            type="text"
            id="search"
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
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
          <select
            id="status"
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
            value={filters.status}
            onChange={handleStatusChange}
          >
            <option value="all">Todos</option>
            <option value="normal">Normais</option>
            <option value="near_expiration">Próximos ao Vencimento</option>
            <option value="expired">Vencidos</option>
          </select>
        </div>
      </div>

      <div className="flex justify-between items-center mt-2">
        <button
          type="button"
          onClick={() => setIsAdvancedFiltersOpen(!isAdvancedFiltersOpen)}
          className="text-sm text-indigo-600 hover:text-indigo-800 flex items-center"
        >
          {isAdvancedFiltersOpen ? (
            <>
              <span className="mr-1">Ocultar filtros avançados</span>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-4 w-4"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M14.707 12.707a1 1 0 01-1.414 0L10 9.414l-3.293 3.293a1 1 0 01-1.414-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 010 1.414z"
                  clipRule="evenodd"
                />
              </svg>
            </>
          ) : (
            <>
              <span className="mr-1">Mostrar filtros avançados</span>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-4 w-4"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                  clipRule="evenodd"
                />
              </svg>
            </>
          )}
        </button>
      </div>

      {isAdvancedFiltersOpen && (
        <div className="mt-4 border-t pt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label
              htmlFor="sortBy"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Ordenar por
            </label>
            <select
              id="sortBy"
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              value={filters.sortBy}
              onChange={handleSortByChange}
            >
              <option value="name">Nome</option>
              <option value="expiration_date">Data de Validade</option>
              <option value="stock">Quantidade em Estoque</option>
            </select>
          </div>
          <div>
            <label
              htmlFor="sortOrder"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Ordem
            </label>
            <select
              id="sortOrder"
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              value={filters.sortOrder}
              onChange={handleSortOrderChange}
            >
              <option value="asc">Crescente</option>
              <option value="desc">Decrescente</option>
            </select>
          </div>
          <div>
            <label
              htmlFor="alertDays"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Dias para alertar
            </label>
            <input
              type="number"
              id="alertDays"
              min="1"
              max="365"
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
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
