'use client'

import { getProductsLogs } from '@/app/(protected)/dashboard/ations/productsLogs'
import { useQuery } from '@tanstack/react-query'

export function useProductLogs() {
  const {
    data,
    error,
    isLoading,
    refetch
  } = useQuery({
    queryKey: ['productLogs'],
    queryFn: async () => {
      const result = await getProductsLogs()
      
      if (!result.success) {
        throw new Error(result.error || 'Erro ao buscar logs de produtos')
      }
      
      return result.logs
    },
    refetchOnWindowFocus: false
  })

  return {
    logs: data || [],
    isLoading,
    error,
    refetch
  }
}
