"use client"

import { ColumnDef } from "@tanstack/react-table"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"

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

export const columns: ColumnDef<Produto>[] = [
  {
    accessorKey: "nomeDoProduto",
    header: "Produto",
  },
  {
    accessorKey: "dataDeValidadeDoProduto",
    header: "Data de Validade",
    cell: ({ row }) => {
      const date = new Date(row.getValue("dataDeValidadeDoProduto"))
      return format(date, "dd/MM/yyyy", { locale: ptBR })
    },
  },
  {
    accessorKey: "loteDoProduto",
    header: "Lote",
  },
  {
    accessorKey: "quantidadeEmEstoque",
    header: "Estoque",
  },
  {
    accessorKey: "ean",
    header: "EAN",
  },
  {
    accessorKey: "pesoDoProduto",
    header: "Peso (kg)",
    cell: ({ row }) => {
      const peso = row.getValue("pesoDoProduto") as number
      return peso > 0 ? peso.toFixed(3) : "-"
    },
  },
  {
    accessorKey: "dataDeCadastro",
    header: "Data de Cadastro",
    cell: ({ row }) => {
      const date = new Date(row.getValue("dataDeCadastro"))
      return format(date, "dd/MM/yyyy", { locale: ptBR })
    },
  },
] 