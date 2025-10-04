import { createColumnHelper } from '@tanstack/react-table';
import type { Product } from '@/features/inventory/types';
import { SortButton } from '@/shared/components/data-table/SortButton';
import { DaysToExpireCell } from '@/features/inventory/components/ProductTable/columns/DaysToExpireCell';
import { calculateDaysUntilExpiration } from '@/shared/utils/';
import { useExpiryDateStore } from '@/features/inventory/store/expiry-date';

const columnHelper = createColumnHelper<Product>();

export const daysToExpireColumn = columnHelper.accessor(
  (product) => {
    const savedDate = useExpiryDateStore.getState().getExpiryDate(product.id);
    const dateToUse = savedDate
      ? savedDate
      : product.inventories && product.inventories.length > 0
      ? product.inventories.reduce((soonest, current) => {
          if (!soonest.expiry_date) return current;
          if (!current.expiry_date) return soonest;
          return new Date(current.expiry_date) < new Date(soonest.expiry_date)
            ? current
            : soonest;
        })?.expiry_date
      : undefined;

    if (!dateToUse) return undefined;

    const days = calculateDaysUntilExpiration(dateToUse);
    return Number.isFinite(days) ? days : undefined;
  },
  {
    id: 'days_to_expire',
    header: ({ column }) => (
      <SortButton column={column}>Dias para vencer</SortButton>
    ),
    cell: ({ row }) => {
      const product = row.original;
      return <DaysToExpireCell product={product} />;
    },
    size: 140,
    enableHiding: true,
  }
);
