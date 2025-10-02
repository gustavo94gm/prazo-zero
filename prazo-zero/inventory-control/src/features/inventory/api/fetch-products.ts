import { getAuthHeaders } from '@prazo-zero/session';
import { API_BASE_URLS } from '@/core/config/constants';
import type { Product, ApiResponse } from '@/features/inventory/types';

export async function fetchProducts(): Promise<Product[]> {
  const authHeaders = await getAuthHeaders();

  const response = await fetch(`${API_BASE_URLS.PRODUCT_SERVICE}/products`, {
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

  const result: ApiResponse = await response.json();

  if (!result.success || !result.data) {
    throw new Error(result.message || 'Failed to fetch products');
  }

  return result.data.items || [];
}
