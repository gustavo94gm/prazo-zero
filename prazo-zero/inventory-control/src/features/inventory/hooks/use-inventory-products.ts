import { useQuery } from '@tanstack/react-query';
import { fetchAwiseProducts } from '@/features/inventory/api';
import { QUERY_CONFIG, QUERY_KEYS } from '@/core/config/constants';

export function useInventoryProducts() {
  const query = useQuery({
    queryKey: [QUERY_KEYS.AWISE_PRODUCTS],
    queryFn: fetchAwiseProducts,
    staleTime: QUERY_CONFIG.STALE_TIME,
    gcTime: QUERY_CONFIG.GC_TIME,
    refetchOnWindowFocus: QUERY_CONFIG.REFETCH_ON_WINDOW_FOCUS,
    retry: QUERY_CONFIG.RETRY_ATTEMPTS,
  });

  return {
    data: query.data || [],
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
    isError: query.isError,
    isFetching: query.isFetching,
  };
}
