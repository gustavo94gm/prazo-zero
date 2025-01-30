'use client'

import { useEffect } from 'react'
import { useProductStore } from '@/store/useProductStore'
import dynamic from 'next/dynamic'
import { DataTableProps } from './data-table'
import toast from 'react-hot-toast'
import { columns } from './columns'
import { useQuery } from '@tanstack/react-query'
import { getProdutos } from '@/services/produtos'
import { Product } from '@/types/product'

// Importação dinâmica do DataTable para evitar problemas de hidratação
const DataTable = dynamic<DataTableProps<Product>>(() => 
  import('./data-table').then((mod) => mod.DataTable),
  { 
    ssr: false,
    loading: () => null
  }
)

export function DataTableClient() {
  const setProducts = useProductStore(state => state.setProducts)
  const { data: produtos, error } = useQuery({
    queryKey: ['produtos'],
    queryFn: getProdutos,
    staleTime: Infinity, // Não precisamos mais refetch automático
  })

  useEffect(() => {
    if (produtos) {
      setProducts(produtos)
    }
  }, [produtos, setProducts])

  if (error) {
    console.error('Erro ao carregar produtos:', error)
    toast.error("Erro ao carregar produtos")
    return null
  }

  return (
    <DataTable
      columns={columns}
      data={produtos || []}
      setData={() => {}}
    />
  )
} 