"use client"

import { ColumnDef, Column } from "@tanstack/react-table"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"
import { Checkbox } from "@/components/ui/checkbox"
import { LuArrowUpDown, LuArrowDownNarrowWide, LuArrowUpNarrowWide } from "react-icons/lu"
import { Button } from "@/components/ui/button"

export type Produto = {
    id: number
    nomeDoProduto: string
    dataDeValidadeDoProduto: string
    loteDoProduto: string
    quantidadeEmEstoque: number
    ean: string
    pesoDoProduto: number
    dataDeCadastro: string
}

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
                    column.toggleSorting(false) // primeiro clique: ordem crescente
                } else if (currentSort === "asc") {
                    column.toggleSorting(true) // segundo clique: ordem decrescente
                } else {
                    column.clearSorting() // terceiro clique: remove ordenação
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

export const columns: ColumnDef<Produto>[] = [
    {
        id: "select",
        header: ({ table }) => (
            <div className="">
                <Checkbox
                    checked={
                        table.getIsAllPageRowsSelected() ||
                        (table.getIsSomePageRowsSelected() && "indeterminate")
                    }
                    onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
                    aria-label="Selecionar tudo"
                />
            </div>
        ),
        cell: ({ row }) => (
            <div className="">
                <Checkbox
                    checked={row.getIsSelected()}
                    onCheckedChange={(value) => row.toggleSelected(!!value)}
                    aria-label="Selecionar linha"
                    onClick={(e) => e.stopPropagation()}
                />
            </div>
        ),
        enableSorting: false,
        enableHiding: false,
        size: 40,
    },
    {
        accessorKey: "nomeDoProduto",
        header: ({ column }) => (
            <SortButton<Produto> column={column}>Produto</SortButton>
          ),
        enableHiding: false,
        size: 250,
    },
    {
        accessorKey: "dataDeValidadeDoProduto",
        header: ({ column }) => (
            <SortButton column={column}>Data de Validade</SortButton>
        ),
        cell: ({ row }) => {
            const date = new Date(row.getValue("dataDeValidadeDoProduto"))
            return format(date, "dd/MM/yyyy", { locale: ptBR })
        },
        size: 150,
    },
    {
        accessorKey: "loteDoProduto",
        header: ({ column }) => (
            <SortButton column={column}>Lote</SortButton>
        ),
        cell: ({ row }) => {
            const lote = row.getValue("loteDoProduto")
            return lote ? lote : "-"
        },
        size: 120,
    },
    {
        accessorKey: "quantidadeEmEstoque",
        header: ({ column }) => (
            <SortButton column={column}>Estoque</SortButton>
        ),
        cell: ({ row }) => {
            const estoque = row.getValue("quantidadeEmEstoque") as number
            return estoque ? estoque.toFixed(0) : "-"
        },
        size: 100,
    },
    {
        accessorKey: "ean",
        header: ({ column }) => (
            <SortButton column={column}>EAN</SortButton>
        ),
        cell: ({ row }) => {
            const ean = row.getValue("ean")
            return ean ? ean : "-"
        },
        size: 150,
    },
    {
        accessorKey: "pesoDoProduto",
        header: ({ column }) => (
            <SortButton column={column}>Peso (kg)</SortButton>
        ),
        cell: ({ row }) => {
            const peso = row.getValue("pesoDoProduto") as number
            return peso > 0 ? peso.toFixed(3) : "-"
        },
        size: 120,
    },
    {
        accessorKey: "dataDeCadastro",
        header: ({ column }) => (
            <SortButton column={column}>Data de Cadastro</SortButton>
        ),
        cell: ({ row }) => {
            const date = new Date(row.getValue("dataDeCadastro"))
            return format(date, "dd/MM/yyyy", { locale: ptBR })
        },
        size: 150,
    },
] 