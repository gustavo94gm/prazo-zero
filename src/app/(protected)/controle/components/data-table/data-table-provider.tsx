'use client'

import { useState, useEffect } from "react"
import {
  ColumnDef,
  getCoreRowModel,
  useReactTable,
  getPaginationRowModel,
  getSortedRowModel,
  SortingState,
  getFilteredRowModel,
  ColumnFiltersState,
  ColumnResizeMode,
} from "@tanstack/react-table"
import { useTablePreferences } from "@/hooks/useTablePreferences"
import { useAlertDays } from "@/hooks/useAlertDays"
import { FilterControls } from "./filter-controls"
import { PaginationControls } from "./pagination-controls"
import { PageSizeControl } from "./page-size-control"
import { TableContent } from "./table"
import { Product } from '@/types/product'

interface DataTableProviderProps<TData, TValue = unknown> {
  columns: ColumnDef<TData, TValue>[]
  data: TData[]
}

export function DataTableProvider<TData extends Product, TValue>({
  columns,
  data,
}: DataTableProviderProps<TData, TValue>) {
  const [mounted, setMounted] = useState(false)
  const { preferences, savePreferences } = useTablePreferences("produtos")
  const [sorting, setSorting] = useState<SortingState>([])
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [rowSelection, setRowSelection] = useState({})
  const [pageSize, setPageSize] = useState(preferences.pageSize)
  const [pageIndex, setPageIndex] = useState(0)
  const [columnVisibility, setColumnVisibility] = useState(preferences.columnVisibility)
  const [columnResizeMode] = useState<ColumnResizeMode>('onChange')
  const { alertDays, saveAlertDays } = useAlertDays()
  const [alertDaysInput, setAlertDaysInput] = useState(alertDays.toString())

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      savePreferences({
        pageSize,
        columnVisibility,
      })
    }, 500)

    return () => clearTimeout(timeoutId)
  }, [pageSize, columnVisibility, savePreferences])

  useEffect(() => {
    setAlertDaysInput(alertDays.toString())
  }, [alertDays])

  const handleAlertDaysChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setAlertDaysInput(value)

    const days = parseInt(value)
    if (!isNaN(days) && days > 0) {
      saveAlertDays(days)
    }
  }

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onRowSelectionChange: setRowSelection,
    onColumnVisibilityChange: setColumnVisibility,
    enableRowSelection: true,
    columnResizeMode,
    enableColumnResizing: true,
    state: {
      sorting,
      columnFilters,
      rowSelection,
      columnVisibility,
      pagination: {
        pageSize,
        pageIndex,
      },
    },
    onPaginationChange: (updater) => {
      if (typeof updater === 'function') {
        const newState = updater({
          pageIndex,
          pageSize,
        })
        setPageIndex(newState.pageIndex)
        setPageSize(newState.pageSize)
      }
    },
    meta: {
      alertDays,
    },
  })

  if (!mounted) {
    return null
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between py-4 max-sm:flex-col max-sm:space-y-2">
        <FilterControls<TData>
          table={table}
          alertDaysInput={alertDaysInput}
          handleAlertDaysChange={handleAlertDaysChange}
          saveAlertDays={saveAlertDays}
        />
        <PageSizeControl 
          pageSize={pageSize}
          setPageSize={(size) => {
            setPageSize(size)
            setPageIndex(0)
          }}
          totalItems={data.length}
        />
      </div>
      <TableContent<TData> table={table} />
      <PaginationControls<TData>
        table={table}
        pageIndex={pageIndex}
        setPageIndex={setPageIndex}
      />
    </div>
  )
} 