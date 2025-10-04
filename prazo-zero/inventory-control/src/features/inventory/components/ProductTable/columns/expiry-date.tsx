import { createColumnHelper } from '@tanstack/react-table';
import type { Product } from '@/features/inventory/types';
import { SortButton } from '@/shared/components/data-table/SortButton';
import { ExpiryDateCell } from '@/features/inventory/components/ProductTable/columns/ExpiryDateCell';
import { useExpiryDateStore } from '@/features/inventory/store/expiry-date';

const columnHelper = createColumnHelper<Product>();

export const expiryDateColumn = columnHelper.accessor(
  (product) => {
    const savedDate = useExpiryDateStore.getState().getExpiryDate(product.id);
    if (savedDate) return savedDate;

    if (!product.inventories || product.inventories.length === 0)
      return undefined;

    const soonest = product.inventories.reduce((soonestInv, current) => {
      if (!soonestInv.expiry_date) return current;
      if (!current.expiry_date) return soonestInv;
      return new Date(current.expiry_date) < new Date(soonestInv.expiry_date)
        ? current
        : soonestInv;
    });

    return soonest?.expiry_date ?? undefined;
  },
  {
    id: 'expiry_date',
    header: ({ column }) => <SortButton column={column}>Vencimento</SortButton>,
    cell: ({ row }) => {
      const product = row.original;
      return <ExpiryDateCell product={product} />;
    },
    size: 180,
    enableHiding: true,
  }
);
