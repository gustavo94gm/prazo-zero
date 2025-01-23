"use client"

import { Table } from "@tanstack/react-table"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { LuColumns } from "react-icons/lu"

interface ColumnVisibilityProps<TData> {
  table: Table<TData>
}

export function ColumnVisibility<TData>({ table }: ColumnVisibilityProps<TData>) {
  const resetPreferences = () => {
    localStorage.removeItem('table-preferences-produtos')
    window.location.reload()
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="ml-auto">
          <LuColumns className="mr-2 h-4 w-4" />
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
                {column.id === "nomeDoProduto"
                  ? "Produto"
                  : column.id === "dataDeValidadeDoProduto"
                  ? "Data de Validade"
                  : column.id === "loteDoProduto"
                  ? "Lote"
                  : column.id === "quantidadeEmEstoque"
                  ? "Estoque"
                  : column.id === "pesoDoProduto"
                  ? "Peso"
                  : column.id === "dataDeCadastro"
                  ? "Data de Cadastro"
                  : column.id}
              </DropdownMenuCheckboxItem>
            )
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
  )
} 