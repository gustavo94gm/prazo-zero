import { createColumnHelper } from '@tanstack/react-table';
import type { Product } from '@/features/inventory/types';
import { SortButton } from '@/shared/components/data-table/SortButton';

const columnHelper = createColumnHelper<Product>();

export const eanColumn = columnHelper.accessor('ean', {
  header: ({ column }) => <SortButton column={column}>EAN</SortButton>,
  cell: ({ row }) => {
    const ean = row.getValue('ean') as string;
    return ean || '-';
  },
  size: 150,
  enableHiding: true,
});
