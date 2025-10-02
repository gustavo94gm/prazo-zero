import { createColumnHelper } from '@tanstack/react-table';
import type { Product } from '@/features/inventory/types';
import { SortButton } from '@/shared/components/data-table/SortButton';
import { ExpiryDateCell } from '@/features/inventory/components/ProductTable/columns/ExpiryDateCell';

const columnHelper = createColumnHelper<Product>();

export const expiryDateColumn = columnHelper.display({
  id: 'expiry_date',
  header: ({ column }) => <SortButton column={column}>Vencimento</SortButton>,
  cell: ({ row }) => {
    const product = row.original;
    return <ExpiryDateCell product={product} />;
  },
  size: 180,
  enableHiding: true,
});
