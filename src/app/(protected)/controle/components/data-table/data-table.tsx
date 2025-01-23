import { ColumnDef } from "@tanstack/react-table"
import { DataTableProvider } from "./data-table-provider"

export interface DataTableProps<TData, TValue = unknown> {
  columns: ColumnDef<TData, TValue>[]
  data: TData[]
  setData: (data: TData[]) => void
}

export function DataTable<TData, TValue>({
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