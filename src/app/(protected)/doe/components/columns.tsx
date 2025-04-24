"use client";

import { ColumnDef, Column } from "@tanstack/react-table";
import { Product } from "@/types/product";
import { Checkbox } from "@/components/ui/checkbox";
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Badge } from "@/components/ui/badge";
import { LuArrowUpDown, LuArrowDownNarrowWide, LuArrowUpNarrowWide } from "react-icons/lu";
import { Button } from "@/components/ui/button";

interface SortButtonProps<TData> {
    column: Column<TData, unknown>
    children: React.ReactNode
}

function SortButton<TData>({ column, children }: SortButtonProps<TData>) {
    return (
        <Button
            variant="ghost"
            onClick={() => {
                const currentSort = column.getIsSorted()
                if (!currentSort) {
                    column.toggleSorting(false)
                } else if (currentSort === "asc") {
                    column.toggleSorting(true)
                } else {
                    column.clearSorting()
                }
            }}
            className="hover:bg-transparent"
        >
            {children}
            <div className="ml-2 h-4 w-4">
                {column.getIsSorted() === "asc" ? (
                    <LuArrowUpNarrowWide className="h-4 w-4" />
                ) : column.getIsSorted() === "desc" ? (
                    <LuArrowDownNarrowWide className="h-4 w-4" />
                ) : (
                    <LuArrowUpDown className="h-4 w-4 opacity-50" />
                )}
            </div>
        </Button>
    )
}

export const donationColumns: ColumnDef<Product>[] = [
  {
    id: "select",
    header: ({ table }) => (
      <Checkbox
        checked={
          table.getIsAllPageRowsSelected() ||
          (table.getIsSomePageRowsSelected() && "indeterminate")
        }
        onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        aria-label="Selecionar todas as linhas"
        className="translate-y-[2px]"
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        aria-label="Selecionar linha"
        className="translate-y-[2px]"
      />
    ),
    enableSorting: false,
    enableHiding: false,
  },
  {
    accessorKey: "nome_do_produto",
    header: ({ column }) => (
      <SortButton column={column}>Produto</SortButton>
    ),
    cell: ({ row }) => <div>{row.getValue("nome_do_produto")}</div>,
    enableSorting: true,
    enableHiding: false,
  },
  {
    accessorKey: "data_de_validade_do_produto",
    header: ({ column }) => (
      <SortButton column={column}>Validade</SortButton>
    ),
    cell: ({ row }) => {
      const date = row.getValue("data_de_validade_do_produto") as string;
      try {
        return <div>{format(new Date(date), 'dd/MM/yyyy', { locale: ptBR })}</div>;
      } catch {
        return <div>Data inválida</div>; // Fallback para datas inválidas
      }
    },
    enableSorting: true,
    enableHiding: false,
  },
  {
    accessorKey: "quantidade_em_estoque",
    header: ({ column }) => (
      <SortButton column={column}>Estoque</SortButton>
    ),
    cell: ({ row }) => {
      const estoque = parseInt(row.getValue("quantidade_em_estoque"), 10);
      return (
        <div className="flex items-center gap-2">
          <span>{estoque}</span>
          {estoque > 20 ? (
            <Badge variant="success" className="bg-green-100 text-green-800 hover:bg-green-100">Alto</Badge>
          ) : estoque > 5 ? (
            <Badge variant="warning" className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">Médio</Badge>
          ) : (
            <Badge variant="destructive" className="bg-red-100 text-red-800 hover:bg-red-100">Baixo</Badge>
          )}
        </div>
      );
    },
    enableSorting: true,
    enableHiding: false,
  },  
];
