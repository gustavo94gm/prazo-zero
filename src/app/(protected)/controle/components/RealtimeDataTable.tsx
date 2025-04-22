'use client'

import dynamic from 'next/dynamic'
import { useRealtimeData } from '@/hooks/useRealtimeData'
import { DataTableProps } from './data-table'
import { columns } from './columns'
import type { Product } from '@/types/product'
import { useState, useMemo } from 'react'
import { logAction } from '@/app/actions/logAction'

const DataTable = dynamic<DataTableProps<Product>>(
  () => import('./data-table').then((mod) => mod.DataTable),
  { ssr: false, loading: () => <div>Carregando dados...</div> }
)

export function RealtimeDataTable() {
  const [searchTerm, setSearchTerm] = useState('')

  const { data, isLoading } = useRealtimeData()
  const filteredData = useMemo(
    () => data.filter(item =>
      item.nome_do_produto.toLowerCase().includes(searchTerm.toLowerCase())
    ),
    [data, searchTerm]
  )

 const handleSearch = (term: string) => {
   setSearchTerm(term)
   logAction('search', { term })
 }

  if (isLoading) {
    return <div>Carregando dados...</div>
  }

  return (
    <div>
     <div className="mb-4">
       <input
         type="text"
         placeholder="Buscar produtos..."
         value={searchTerm}
         onChange={e => handleSearch(e.target.value)}
         className="border rounded p-2 w-full"
       />
     </div>
      <h2 className="text-xl font-semibold mb-4">Dados em Tempo Real</h2>
      <DataTable columns={columns} data={filteredData} setData={() => {}} />
    </div>
  )
}
