import { getProdutos } from "@/services/produtos"
import { HydrationBoundary, QueryClient, dehydrate } from '@tanstack/react-query'
import { Suspense } from 'react'
import { TableSkeleton } from './components/table-skeleton'
import { ProdutosDataTable } from './components/ProdutosDataTable'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export default async function ControleDeValidade() {
  const queryClient = new QueryClient()
  
  // Pré-fetch dos dados no servidor
  await queryClient.prefetchQuery({
    queryKey: ['produtos'],
    queryFn: getProdutos,
    staleTime: 0
  })

  return (
    <div className="container mx-auto py-10">
      <Suspense fallback={<TableSkeleton />}>
        <HydrationBoundary state={dehydrate(queryClient)}>
          <ProdutosDataTable />
        </HydrationBoundary>
      </Suspense>
    </div>
  )
}
