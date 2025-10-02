import { createColumnHelper } from '@tanstack/react-table';
import type { Product } from '@/features/inventory/types';
import { SortButton } from '@/shared/components/data-table/SortButton';

const columnHelper = createColumnHelper<Product>();

export const stockColumn = columnHelper.accessor('total_stock', {
  header: ({ column }) => <SortButton column={column}>Estoque</SortButton>,
  cell: ({ row }) => {
    const estoque = row.getValue('total_stock') as number;
    return estoque ? estoque.toFixed(0) : '-';
  },
  size: 100,
  enableHiding: true,
});
