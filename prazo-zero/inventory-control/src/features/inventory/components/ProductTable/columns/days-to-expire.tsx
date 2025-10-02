import { createColumnHelper } from '@tanstack/react-table';
import type { Product } from '@/features/inventory/types';
import { SortButton } from '@/shared/components/data-table/SortButton';
import { DaysToExpireCell } from '@/features/inventory/components/ProductTable/columns/DaysToExpireCell';

const columnHelper = createColumnHelper<Product>();

export const daysToExpireColumn = columnHelper.display({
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
});
