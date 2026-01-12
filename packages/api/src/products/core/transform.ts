import type { Product, DirectAwiseProduct } from '../types';

export function transformAwiseProducts(awiseProducts: DirectAwiseProduct[]): Product[] {
  return awiseProducts.map((product): Product => {
    return {
      id: product.id,
      name: product.name || '',
      unit: product.unit || 'UN',
      ean: product.barCode || '',
      company_id: 'awise',
      total_stock: typeof product.currentStock === 'number' ? product.currentStock : 0,
      display_name: product.name || '',
      created_at: product.createdDateTime || '',
      updated_at: product.changedDateTime || '',
      brand: product.brand || product.purpose || '',
      weight: typeof product.netWeight === 'number' ? product.netWeight : 0,
      custom_name: product.code || '',
      observation: product.observation,
      variations:
        product.variations && typeof product.variations === 'object' && product.variations !== null
          ? product.variations
          : undefined,
      attributes: product as unknown as Record<string, unknown>,
    };
  });
}
