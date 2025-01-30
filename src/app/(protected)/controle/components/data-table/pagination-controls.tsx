'use client'

import { memo } from 'react'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { LuArrowBigLeft, LuArrowBigRight, LuArrowBigRightDash, LuArrowBigLeftDash } from "react-icons/lu"
import { Table } from "@tanstack/react-table"
import { Product } from "@/types/product"

interface PaginationControlsProps<TData> {
  table: Table<TData>
  pageIndex: number
  setPageIndex: (index: number) => void
}

export function PaginationControls<TData>({ 
  table, 
  pageIndex, 
  setPageIndex 
}: PaginationControlsProps<TData>) {
  return (
    <div className="flex items-center justify-between space-x-2 py-4 max-sm:flex-col max-sm:space-y-2">
      <div className="flex items-center space-x-2">
        <p className="text-sm text-muted-foreground">
          Página {table.getState().pagination.pageIndex + 1} de{" "}
          {table.getPageCount()}
        </p>
        <div className="flex items-center space-x-1">
          <Input
            className="h-8 w-16"
            type="number"
            min={1}
            max={table.getPageCount()}
            value={pageIndex + 1}
            onChange={(e) => {
              const page = e.target.value ? Number(e.target.value) - 1 : 0
              if (page >= 0 && page < table.getPageCount()) {
                setPageIndex(page)
              }
            }}
          />
          <p className="text-sm text-muted-foreground">de {table.getPageCount()}</p>
        </div>
      </div>
      <div className="flex items-center space-x-2">
        <p className="text-sm text-muted-foreground">
          Total de produtos cadastrados: {table.getFilteredRowModel().rows.length}
        </p>
        <Button
          variant="outline"
          size="sm"
          onClick={() => table.setPageIndex(0)}
          disabled={!table.getCanPreviousPage()}
        >
          <LuArrowBigLeftDash className="h-4 w-4" />
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => table.previousPage()}
          disabled={!table.getCanPreviousPage()}
        >
          <LuArrowBigLeft className="h-4 w-4" />
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => table.nextPage()}
          disabled={!table.getCanNextPage()}
        >
          <LuArrowBigRight className="h-4 w-4" />
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => table.setPageIndex(table.getPageCount() - 1)}
          disabled={!table.getCanNextPage()}
        >
          <LuArrowBigRightDash className="h-4 w-4" />
        </Button>
      </div>
    </div>
  )
}

PaginationControls.displayName = 'PaginationControls'