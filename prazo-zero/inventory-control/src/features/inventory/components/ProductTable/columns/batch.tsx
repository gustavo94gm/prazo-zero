import { createColumnHelper } from '@tanstack/react-table';
import type { Product, Inventory } from '@/features/inventory/types';
import { SortButton } from '@/shared/components/data-table/SortButton';

const columnHelper = createColumnHelper<Product>();

type ProductWithVariations = Product;

function getSoonestInventory(product: Product): Inventory | null {
  if (!product.inventories || product.inventories.length === 0) {
    return null;
  }

  return product.inventories.reduce(
    (soonest: Inventory, current: Inventory) => {
      if (!soonest.expiry_date) return current;
      if (!current.expiry_date) return soonest;
      return new Date(current.expiry_date) < new Date(soonest.expiry_date)
        ? current
        : soonest;
    }
  );
}

export const batchColumn = columnHelper.accessor(
  (product) => {
    const variationFromProduct =
      product?.variations && Object.keys(product.variations).length > 0
        ? Object.values(product.variations)[0]
        : undefined;

    if (variationFromProduct) return variationFromProduct;

    const soonestInventory = getSoonestInventory(product as Product);
    return soonestInventory?.batch_number ?? undefined;
  },
  {
    id: 'batch_number',
    header: ({ column }) => <SortButton column={column}>Lote</SortButton>,
    cell: ({ row }) => {
      const product = row.original as ProductWithVariations;

      const variationFromProduct =
        product?.variations && Object.keys(product.variations).length > 0
          ? Object.values(product.variations)[0]
          : undefined;

      const variation = variationFromProduct;

      if (variation) return variation;

      const soonestInventory = getSoonestInventory(product as Product);
      return soonestInventory?.batch_number || '-';
    },
    size: 120,
    enableHiding: true,
  }
);
