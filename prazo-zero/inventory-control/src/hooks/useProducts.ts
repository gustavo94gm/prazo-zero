import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { useProductStore } from '../store/useProductStore';
import type {
  Product,
  ProductApiResponse,
  ProductPaginatedData,
} from '../types/product';

const PRODUCT_SERVICE_BASE_URL = 'http://localhost:8000/api/v1';

async function fetchProducts(): Promise<Product[]> {
  try {
    console.log('Fetching products...');

    const response = await fetch(`${PRODUCT_SERVICE_BASE_URL}/products`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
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

    // Handle the pagination response structure: result.data.products
    if (typeof result.data === 'object' && 'products' in result.data) {
      const paginatedData = result.data as ProductPaginatedData;
      console.log('Extracted products:', paginatedData.products);

      // Map API fields to expected fields for compatibility
      const mappedProducts = paginatedData.products.map((product: Product) => ({
        ...product,
        // Map API fields to expected column accessors
        data_de_validade_do_produto:
          product.data_de_validade_do_produto || product.data_de_validade,
        lote_do_produto: product.lote_do_produto || product.lote,
        peso_do_produto: product.peso_do_produto || product.peso,
        ean: product.ean || product.produto_ean,
      }));

      return mappedProducts || [];
    }

    // Fallback: garantir que sempre retornamos um array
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
