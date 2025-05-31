"use client";

import React, { useEffect, useRef } from "react";
import {
  useReactTable,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  getFilteredRowModel,
} from "@tanstack/react-table";
import { donationColumns } from "./columns";
import { useDonation } from "../context/DonationContext";
import { Product } from "@/types/product";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useState } from "react";
import { flexRender } from "@tanstack/react-table";

interface ProductSelectionTabProps {
  produtos: Product[];
}

export function ProductSelectionTab({ produtos }: ProductSelectionTabProps) {
  const { selectedProducts, setSelectedProducts, goToNextTab } = useDonation();
  const [searchTerm, setSearchTerm] = useState("");
  const [rowSelection, setRowSelection] = useState<Record<number, boolean>>({});
  const [filteredProdutos, setFilteredProdutos] = useState<Product[]>([]);

  // Ref para controlar atualização de estados e evitar loops infinitos
  const isUpdatingFromSelection = useRef(false);

  // Filtra produtos apenas com estoque positivo e pelo termo de busca
  useEffect(() => {
    const filtered = produtos.filter(
      (p) =>
        p.quantidade_em_estoque > 0 &&
        (p.nome_do_produto || "")
          .toLowerCase()
          .includes(searchTerm.toLowerCase())
    );
    setFilteredProdutos(filtered);
  }, [produtos, searchTerm]);

  // Inicializa a seleção apenas quando os produtos filtrados mudam
  // Sem depender de selectedProducts para evitar ciclo infinito
  useEffect(() => {
    // Evita acionar outro useEffect ao definir rowSelection
    isUpdatingFromSelection.current = true;

    const selection: Record<number, boolean> = {};
    filteredProdutos.forEach((produto, index) => {
      if (selectedProducts.some((p) => p.id === produto.id)) {
        selection[index] = true;
      }
    });

    setRowSelection(selection);

    // Restaura a flag depois que a atualização foi processada
    setTimeout(() => {
      isUpdatingFromSelection.current = false;
    }, 0);
  }, [filteredProdutos, selectedProducts]);

  const table = useReactTable({
    data: filteredProdutos,
    columns: donationColumns,
    state: {
      rowSelection,
    },
    enableRowSelection: true,
    onRowSelectionChange: setRowSelection,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    initialState: {
      pagination: {
        pageSize: 10,
      },
    },
  });

  // Apenas atualiza selectedProducts quando rowSelection muda
  // e não está sendo atualizado pelo efeito anterior
  useEffect(() => {
    if (!isUpdatingFromSelection.current) {
      const selectedRows = table.getFilteredSelectedRowModel().rows;
      const products = selectedRows.map((row) => row.original);
      setSelectedProducts(products);
    }
  }, [rowSelection, table, setSelectedProducts]);

  const handleNext = () => {
    if (selectedProducts.length > 0) {
      goToNextTab();
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <Input
          placeholder="Buscar produtos..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="max-w-sm"
        />
        <p className="text-sm text-muted-foreground ml-auto">
          {selectedProducts.length} produto(s) selecionado(s)
        </p>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                  onClick={() => row.toggleSelected()}
                  className="cursor-pointer"
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={donationColumns.length}
                  className="h-24 text-center"
                >
                  Nenhum produto encontrado.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
          >
            Anterior
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
          >
            Próximo
          </Button>
          <span className="text-sm text-muted-foreground">
            Página {table.getState().pagination.pageIndex + 1} de{" "}
            {table.getPageCount()}
          </span>
        </div>

        <Button onClick={handleNext} disabled={selectedProducts.length === 0}>
          Próximo: Informar Quantidade
        </Button>
      </div>
    </div>
  );
}
