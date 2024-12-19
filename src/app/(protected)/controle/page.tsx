import { getProdutos } from "@/services/produtos"
import { HydrationBoundary, QueryClient, dehydrate } from '@tanstack/react-query'
import { ProdutosDataTable } from './ProdutosDataTable'

export default async function ControleDeValidade() {
  const queryClient = new QueryClient()
  
  // Pré-fetch dos dados no servidor
  await queryClient.prefetchQuery({
    queryKey: ['produtos'],
    queryFn: getProdutos
  })

  return (
    <div className="container mx-auto py-10">
      <HydrationBoundary state={dehydrate(queryClient)}>
        <ProdutosDataTable />
      </HydrationBoundary>
    </div>
  )
}
