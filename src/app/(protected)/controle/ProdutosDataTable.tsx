'use client'

import { useQuery } from '@tanstack/react-query'
import { getProdutos } from '@/services/produtos'
import { DataTable } from './data-table'
import { columns } from './columns'
import { Skeleton } from '@/components/ui/skeleton'
import toast from 'react-hot-toast'
import { useEffect } from 'react'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export function ProdutosDataTable() {
  const { data: produtos, isLoading, error, refetch } = useQuery({
    queryKey: ['produtos'],
    queryFn: getProdutos,
  })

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

          const messages = {
            INSERT: 'Novo produto adicionado no banco de dados. Atualizando a tabela...',
            UPDATE: 'Produto atualizado no banco de dados. Atualizando a tabela...',
            DELETE: 'Produto removido do banco de dados. Atualizando a tabela...'
          }

          toast.custom((t) => (
            <div className={`${t.visible ? 'animate-enter' : 'animate-leave'} max-w-md w-full bg-white shadow-lg rounded-lg pointer-events-auto flex ring-1 ring-black ring-opacity-5 ml-auto`}>
              <div className="flex-1 w-0 p-4">
                <p className="text-sm font-medium text-gray-900">
                  {messages[payload.eventType as keyof typeof messages]}
                </p>
              </div>
            </div>
          ))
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