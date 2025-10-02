import { API_BASE_URLS } from '@/core/config/constants';
import type {
  Product,
  AwiseApiResponse,
  AwiseProduct,
} from '@/features/inventory/types';

function transformAwiseProducts(awiseProducts: AwiseProduct[]): Product[] {
  return awiseProducts.map(
    (awiseProduct): Product => ({
      id: awiseProduct.id,
      name: awiseProduct.attributes.name,
      unit: awiseProduct.attributes.unit || 'UN',
      ean: awiseProduct.attributes.barCode || '',
      company_id: 'awise',
      total_stock: 0,
      display_name: awiseProduct.attributes.name,
      created_at: awiseProduct.attributes.createdDateTime,
      updated_at: awiseProduct.attributes.changedDateTime,
      brand: awiseProduct.attributes.purpose,
      weight: awiseProduct.attributes.netWeight,
      custom_name: awiseProduct.attributes.code,
      variations: awiseProduct.attributes.variations,
      attributes: awiseProduct.attributes,
    })
  );
}

export async function fetchAwiseProducts(): Promise<Product[]> {
  const response = await fetch(`${API_BASE_URLS.AWISE_SERVICE}/products`, {
    method: 'GET',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  const result: AwiseApiResponse = await response.json();

  if (!result.success || !result.data) {
    throw new Error(result.message || 'Failed to fetch awise products');
  }

  return transformAwiseProducts(result.data.data);
}
