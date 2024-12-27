'use client'

import { useQuery } from '@tanstack/react-query'
import { getProdutos } from '@/services/produtos'
import { columns, Produto } from './columns'
import { Skeleton } from '@/components/ui/skeleton'
import toast from 'react-hot-toast'
import { useEffect } from 'react'
import { createClient } from '@supabase/supabase-js'
import { useProductStore } from '@/store/useProductStore'
import dynamic from 'next/dynamic'
import { DataTableProps } from './data-table'

const DataTable = dynamic<DataTableProps<Produto>>(() => 
  import('./data-table').then((mod) => {
    const { DataTable } = mod
    return DataTable
  }),
  { ssr: false }
)

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export function ProdutosDataTable() {
  const setProducts = useProductStore(state => state.setProducts)
  const { data: produtos, isLoading, error, refetch } = useQuery({
    queryKey: ['produtos'],
    queryFn: getProdutos,
    staleTime: 0,
  })

  useEffect(() => {
    if (produtos) {
      setProducts(produtos)
    }
  }, [produtos, setProducts])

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
        (payload) => {
          console.log('Mudança detectada:', payload)
          refetch()
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [refetch])

  if (isLoading) {
    return <TableSkeleton />
  }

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

function TableSkeleton() {
  return (
    <div className="container mx-auto py-10">
      <div className="flex items-center py-4">
        <Skeleton className="h-10 w-[320px] bg-gray-200 animate-pulse" />
      </div>

      <div className="rounded-md border">
        <div className="border-b">
          <div className="flex h-12">
            {Array.from({ length: 7 }).map((_, i) => (
              <div key={i} className="flex-1 p-4">
                <Skeleton className="h-4 w-[80%] bg-gray-200 animate-pulse" />
              </div>
            ))}
          </div>
        </div>

        {Array.from({ length: 5 }).map((_, rowIndex) => (
          <div key={rowIndex} className="border-b">
            <div className="flex h-16">
              {Array.from({ length: 7 }).map((_, colIndex) => (
                <div key={colIndex} className="flex-1 p-4">
                  <Skeleton className="h-4 w-[90%] bg-gray-200 animate-pulse" />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-end space-x-2 py-4">
        <Skeleton className="h-8 w-[80px] bg-gray-200 animate-pulse" />
        <Skeleton className="h-8 w-[80px] bg-gray-200 animate-pulse" />
      </div>
    </div>
  )
} 