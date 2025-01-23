'use client'

import { useEffect } from 'react'
import { useProductStore } from '@/store/useProductStore'
import { createClient } from '@supabase/supabase-js'
import dynamic from 'next/dynamic'
import { DataTableProps } from './data-table'
import toast from 'react-hot-toast'
import { columns } from './columns'
import { useQuery } from '@tanstack/react-query'
import { getProdutos } from '@/services/produtos'

// Importação dinâmica do DataTable para evitar problemas de hidratação
const DataTable = dynamic<DataTableProps<any>>(() => 
  import('./data-table').then((mod) => mod.DataTable),
  { 
    ssr: false,
    loading: () => null
  }
)

// Criação do cliente Supabase fora do componente
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export function DataTableClient() {
  const setProducts = useProductStore(state => state.setProducts)
  const { data: produtos, error, refetch } = useQuery({
    queryKey: ['produtos'],
    queryFn: getProdutos,
    staleTime: 0,
  })

  useEffect(() => {
    if (produtos) {
      setProducts(produtos)
    }
  }, [produtos, setProducts])

  // Efeito para escutar mudanças no Supabase
  useEffect(() => {
    const channel = supabase
      .channel('table-db-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'miniMercadoEAcougueOliveira'
        },
        () => {
          refetch()
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [refetch])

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