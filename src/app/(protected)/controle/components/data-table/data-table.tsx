import { ColumnDef } from "@tanstack/react-table"
import { DataTableProvider } from "./data-table-provider"
import { Product } from "@/types/product"

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[]
  data: TData[]
  setData: (data: TData[]) => void
}

export function DataTable<TData extends Product, TValue>({
  columns,
  data,
  setData,
}: DataTableProps<TData, TValue>) {
  return (
    <DataTableProvider
      columns={columns}
      data={data}
      setData={setData}
    />
  )
} 