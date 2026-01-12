import type { Product, DirectAwiseApiResponse } from '../types';
import { http } from '../../http/client';
import { transformAwiseProducts } from '../core/transform';

export async function fetchAwiseProducts(
  companyId: string
): Promise<Product[]> {
  if (!companyId) {
    throw new Error('Company ID is required to fetch products.');
  }

  const result = await http.get<DirectAwiseApiResponse>('/products', {
    baseUrlKey: 'AWISE_SERVICE',
    query: { company_id: companyId },
  });

  if (!result.success || !result.data) {
    throw new Error(result.message || 'Failed to fetch awise products');
  }

  return transformAwiseProducts(result.data);
}
