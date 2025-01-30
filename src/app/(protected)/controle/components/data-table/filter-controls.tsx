'use client'

import { memo, useEffect } from 'react'
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { ColumnVisibility } from "../column-visibility"
import { Table } from "@tanstack/react-table"
import { useProductStore } from '@/store/useProductStore'
import { Product } from '@/types/product'

interface FilterControlsProps<TData> {
  table: Table<TData>
  alertDaysInput: string
  handleAlertDaysChange: (e: React.ChangeEvent<HTMLInputElement>) => void
  saveAlertDays: (days: number) => void
}

export function FilterControls<TData>({ 
  table,
  alertDaysInput,
  handleAlertDaysChange,
  saveAlertDays
}: FilterControlsProps<TData>) {
  const { alertDays, setAlertDays } = useProductStore(state => ({
    alertDays: state.alertDays,
    setAlertDays: state.setAlertDays
  }))

  useEffect(() => {
    if (alertDaysInput !== alertDays.toString()) {
      handleAlertDaysChange({ target: { value: alertDays.toString() } } as React.ChangeEvent<HTMLInputElement>)
    }
  }, [alertDays, alertDaysInput, handleAlertDaysChange])

  const handleAlertDaysChangeAndUpdate = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleAlertDaysChange(e)
    const days = parseInt(e.target.value)
    if (!isNaN(days) && days > 0) {
      setAlertDays(days)
      saveAlertDays(days)
    }
  }

  const handleBlur = () => {
    if (!alertDaysInput || parseInt(alertDaysInput) <= 0) {
      const defaultDays = 14
      setAlertDays(defaultDays)
      saveAlertDays(defaultDays)
      handleAlertDaysChange({ target: { value: defaultDays.toString() } } as React.ChangeEvent<HTMLInputElement>)
    }
  }

  return (
    <div className="flex items-center gap-2">
      <Input
        placeholder="Filtrar produtos..."
        value={(table.getColumn("nomeDoProduto")?.getFilterValue() as string) ?? ""}
        onChange={(event) =>
          table.getColumn("nomeDoProduto")?.setFilterValue(event.target.value)
        }
        className="max-w-sm"
      />
      <Select
        value={(table.getColumn("statusProduto")?.getFilterValue() as string) ?? "todos"}
        onValueChange={(value) => {
          table.getColumn("statusProduto")?.setFilterValue(value === "todos" ? "" : value)
        }}
      >
        <SelectTrigger>
          <SelectValue placeholder="Filtrar por estado" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="todos">Todos os estados</SelectItem>
          <SelectItem value="vencido">Vencidos</SelectItem>
          <SelectItem value="vence em breve">Vence em breve</SelectItem>
          <SelectItem value="ok">OK</SelectItem>
        </SelectContent>
      </Select>
      <ColumnVisibility table={table} />
      <div className="flex items-center gap-2 w-full">
        <Input
          type="number"
          min={1}
          value={alertDaysInput}
          onChange={handleAlertDaysChangeAndUpdate}
          onBlur={handleBlur}
          className="w-20"
          placeholder="14"
        />
        <span className="text-sm text-muted-foreground">
          Dias de alerta
        </span>
      </div>
    </div>
  )
}

FilterControls.displayName = 'FilterControls'