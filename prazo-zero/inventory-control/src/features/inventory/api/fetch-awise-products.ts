import { API_BASE_URLS } from '@/core/config/constants';
import type { Product } from '@/features/inventory/types';
import { getUserEmail } from '@prazo-zero/session';

interface DirectAwiseProduct {
  id: string;
  name: string;
  code: string;
  barCode: string;
  unit: string;
  price: number;
  service: boolean;
  imagesUrl: string[];
  netWeight: number;
  grossWeight: number;
  purpose: string;
  metaProductId: string;
  variations: Record<string, string> | null;
  sendToEcommerce: boolean;
  company: string;
  createdDateTime: string;
  changedDateTime: string;
  supplierReferences: unknown[];
  totalImagesUrl: number;
  margin: number;
  nuvemshopUnrecoverableSyncError: boolean;
  hasAvailableStock: boolean;
  isBellowMinimumStock: boolean;
  isBelowOrMinimumStock: boolean;
  isAboveOrMaximumStock: boolean;
  currentStock: number;
  maximumStock: number;
  minimumStock: number;
  brand?: string;
  htmlDescription?: string;
  metaProductName?: string;
  quantityInSaleIntents?: number;
}

interface DirectAwiseApiResponse {
  success: boolean;
  data: DirectAwiseProduct[];
  message?: string;
}

function transformAwiseProducts(
  awiseProducts: DirectAwiseProduct[]
): Product[] {
  return awiseProducts.map((product): Product => {
    return {
      id: product.id,
      name: product.name || '',
      unit: product.unit || 'UN',
      ean: product.barCode || '',
      company_id: 'awise',
      total_stock:
        typeof product.currentStock === 'number' ? product.currentStock : 0,
      display_name: product.name || '',
      created_at: product.createdDateTime || '',
      updated_at: product.changedDateTime || '',
      brand: product.brand || product.purpose || '',
      weight: typeof product.netWeight === 'number' ? product.netWeight : 0,
      custom_name: product.code || '',
      variations:
        product.variations &&
        typeof product.variations === 'object' &&
        product.variations !== null
          ? product.variations
          : undefined,
      attributes: product as unknown as Record<string, unknown>,
    };
  });
}

export async function fetchAwiseProducts(): Promise<Product[]> {
  const userEmail = getUserEmail();

  if (!userEmail) {
    throw new Error('User email not found. Please login again.');
  }

  const url = new URL(`${API_BASE_URLS.AWISE_SERVICE}/products`);
  url.searchParams.append('email', userEmail);

  const response = await fetch(url.toString(), {
    method: 'GET',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  const result: DirectAwiseApiResponse = await response.json();

  if (!result.success || !result.data) {
    throw new Error(result.message || 'Failed to fetch awise products');
  }

  return transformAwiseProducts(result.data);
}
