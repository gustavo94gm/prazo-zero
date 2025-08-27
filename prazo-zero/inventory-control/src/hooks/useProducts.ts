import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { useProductStore } from '../store/useProductStore';
import { authClient } from '../lib/auth-client';
import type {
  Product,
  ProductApiResponse,
  ProductPaginatedData,
} from '../types/product';

const PRODUCT_SERVICE_BASE_URL = 'http://localhost:8000/api/v1';

async function fetchProducts(): Promise<Product[]> {
  try {
    console.log('Fetching products...');

    const authHeaders = await authClient.getAuthHeaders();
    console.log('Auth headers:', authHeaders);

    const response = await fetch(`${PRODUCT_SERVICE_BASE_URL}/products`, {
      method: 'GET',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...authHeaders,
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result: ProductApiResponse = await response.json();
    console.log('API Response:', result);

    if (!result.success || !result.data) {
      throw new Error(result.error || 'Failed to fetch products');
    }

    if (typeof result.data === 'object' && 'products' in result.data) {
      const paginatedData = result.data as ProductPaginatedData;
      console.log('Extracted products:', paginatedData.products);

      const mappedProducts = paginatedData.products.map((product: Product) => ({
        ...product,
        data_de_validade_do_produto:
          product.data_de_validade_do_produto || product.data_de_validade,
        lote_do_produto: product.lote_do_produto || product.lote,
        peso_do_produto: product.peso_do_produto || product.peso,
        ean: product.ean || product.produto_ean,
      }));

      return mappedProducts || [];
    }

    return Array.isArray(result.data) ? result.data : [result.data];
  } catch (error) {
    console.error('Error fetching products:', error);
    throw error;
  }
}

export function useProducts() {
  const queryClient = useQueryClient();
  const { setProducts, setLoading, setError } = useProductStore();

  const query = useQuery({
    queryKey: ['products'],
    queryFn: fetchProducts,
    staleTime: 5 * 60 * 1000, // 5 minutos
    gcTime: 10 * 60 * 1000, // 10 minutos (updated from cacheTime)
    refetchOnWindowFocus: false,
    retry: 2,
  });

  // Use useEffect to handle state updates
  useEffect(() => {
    if (query.data) {
      setProducts(query.data);
      setError(null);
    }
    if (query.error) {
      console.error('Products query error:', query.error);
      setError(query.error.message);
      setProducts([]);
    }
    setLoading(query.isLoading);
  }, [
    query.data,
    query.error,
    query.isLoading,
    setProducts,
    setError,
    setLoading,
  ]);

  const refetch = () => {
    setLoading(true);
    return queryClient.invalidateQueries({ queryKey: ['products'] });
  };

  return {
    data: query.data || [],
    isLoading: query.isLoading,
    error: query.error,
    refetch,
    isError: query.isError,
    isFetching: query.isFetching,
  };
}
