"use client"

import { ColumnDef, Column } from "@tanstack/react-table"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"
import { Checkbox } from "@/components/ui/checkbox"
import { LuArrowUpDown, LuArrowDownNarrowWide, LuArrowUpNarrowWide } from "react-icons/lu"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { differenceInDays } from "date-fns"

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

function getProductStatus(validadeDate: Date, alertDays: number) {
    const today = new Date()
    
    // Normaliza as datas para comparação (remove as horas/minutos/segundos)
    const normalizedToday = new Date(today.getFullYear(), today.getMonth(), today.getDate())
    const normalizedValidade = new Date(validadeDate.getFullYear(), validadeDate.getMonth(), validadeDate.getDate())
    
    const daysUntilExpiration = differenceInDays(normalizedValidade, normalizedToday)

    if (daysUntilExpiration < 0) {
        return {
            status: "Vencido",
            variant: "destructive" as const,
            daysText: `há ${Math.abs(daysUntilExpiration)} dia${Math.abs(daysUntilExpiration) === 1 ? '' : 's'}`
        }
    }

    if (daysUntilExpiration === 0) {
        return {
            status: "Vence hoje",
            variant: "warning" as const,
            daysText: ""
        }
    }

    if (daysUntilExpiration <= alertDays) {
        return {
            status: "Vence em breve:",
            variant: "warning" as const,
            daysText: `${daysUntilExpiration} dia${daysUntilExpiration === 1 ? '' : 's'}`
        }
    }

    return {
        status: "OK:",
        variant: "success" as const,
        daysText: `faltam ${daysUntilExpiration} dia${daysUntilExpiration === 1 ? '' : 's'}`
    }
}

export const columns: ColumnDef<Produto>[] = [
    {
        id: "select",
        header: ({ table }) => (
            <div className="px-1">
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
            <div className="px-1">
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
            <SortButton column={column}>Produto</SortButton>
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
            const date = row.getValue("dataDeValidadeDoProduto") as string
            const utcDate = new Date(date)
            utcDate.setUTCHours(12)
            return format(utcDate, "dd/MM/yyyy", { locale: ptBR })
        },
        size: 150,
    },
    {
        id: "statusProduto",
        header: ({ column }) => (
            <SortButton column={column}>Estado do Produto</SortButton>
        ),
        accessorFn: (row) => {
            const date = new Date(row.dataDeValidadeDoProduto)
            date.setUTCHours(12)
            const daysUntilExpiration = differenceInDays(
                new Date(date.getFullYear(), date.getMonth(), date.getDate()),
                new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate())
            )
            return daysUntilExpiration
        },
        cell: ({ row, table }) => {
            const date = new Date(row.getValue("dataDeValidadeDoProduto"))
            date.setUTCHours(12)
            const alertDays = (table.options.meta as { alertDays?: number })?.alertDays || 14
            const { status, variant, daysText } = getProductStatus(date, alertDays)

            return (
                <Badge variant={variant}>
                    {status} {daysText}
                </Badge>
            )
        },
        filterFn: (row, id, filterValue: string) => {
            const date = new Date(row.getValue("dataDeValidadeDoProduto"))
            date.setUTCHours(12)
            const alertDays = 14
            const { status } = getProductStatus(date, alertDays)
            return status.toLowerCase().includes(filterValue.toLowerCase())
        },
        size: 150,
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
            const date = row.getValue("dataDeCadastro") as string
            const utcDate = new Date(date)
            utcDate.setUTCHours(12)
            return format(utcDate, "dd/MM/yyyy", { locale: ptBR })
        },
        size: 150,
    },
]