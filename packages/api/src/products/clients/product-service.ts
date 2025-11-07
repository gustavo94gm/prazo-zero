import type { Product, ProductListResponse } from '../types';
import { http } from '../../http/client';

export async function fetchProducts(): Promise<Product[]> {
  const result = await http.get<ProductListResponse>('/products', {
    baseUrlKey: 'PRODUCT_SERVICE',
  });

  if (!result.success || !result.data) {
    throw new Error(result.message || 'Failed to fetch products');
  }

  return result.data.items || [];
}
