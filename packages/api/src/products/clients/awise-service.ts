import { getUserEmail } from '@prazo-zero/session';
import type { Product, DirectAwiseApiResponse } from '../types';
import { http } from '../../http/client';
import { transformAwiseProducts } from '../core/transform';

export async function fetchAwiseProducts(email?: string): Promise<Product[]> {
  const userEmail = email ?? getUserEmail();

  if (!userEmail) {
    throw new Error('User email not found. Please login again.');
  }

  const result = await http.get<DirectAwiseApiResponse>('/products', {
    baseUrlKey: 'AWISE_SERVICE',
    query: { email: userEmail },
  });

  if (!result.success || !result.data) {
    throw new Error(result.message || 'Failed to fetch awise products');
  }

  return transformAwiseProducts(result.data);
}
