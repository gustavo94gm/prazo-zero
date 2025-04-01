"use client";

import { Table } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LuColumns2 } from "react-icons/lu";

interface ColumnVisibilityProps<TData> {
  table: Table<TData>;
}

export function ColumnVisibility<TData>({
  table,
}: ColumnVisibilityProps<TData>) {
  const resetPreferences = () => {
    localStorage.removeItem("table-preferences-produtos");
    window.location.reload();
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="ml-auto">
          <LuColumns2 className="mr-2 h-4 w-4" />
          Colunas
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-[150px]">
        <DropdownMenuLabel>Visibilidade</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {table
          .getAllColumns()
          .filter(
            (column) =>
              typeof column.accessorFn !== "undefined" && column.getCanHide()
          )
          .map((column) => {
            return (
              <DropdownMenuCheckboxItem
                key={column.id}
                className="capitalize"
                checked={column.getIsVisible()}
                onCheckedChange={(value) => column.toggleVisibility(!!value)}
              >
                {column.id === "nome_do_produto"
                  ? "Produto"
                  : column.id === "data_de_validade_do_produto"
                  ? "Data de Validade"
                  : column.id === "lote_do_produto"
                  ? "Lote"
                  : column.id === "quantidade_em_estoque"
                  ? "Estoque"
                  : column.id === "peso_do_produto"
                  ? "Peso"
                  : column.id === "data_de_cadastro"
                  ? "Data de Cadastro"
                  : column.id}
              </DropdownMenuCheckboxItem>
            );
          })}
        <DropdownMenuSeparator />
        <DropdownMenuCheckboxItem
          onClick={resetPreferences}
          className="text-destructive"
        >
          Resetar Preferências
        </DropdownMenuCheckboxItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
