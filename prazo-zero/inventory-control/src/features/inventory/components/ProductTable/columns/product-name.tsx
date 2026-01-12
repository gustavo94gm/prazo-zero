import { createColumnHelper } from '@tanstack/react-table';
import type { Product } from '@/features/inventory/types';
import { SortButton } from '@/shared/components/data-table/SortButton';

const columnHelper = createColumnHelper<Product>();

export const productNameColumn = columnHelper.accessor('display_name', {
  header: ({ column }) => <SortButton column={column}>Produto</SortButton>,
  cell: ({ row }) => {
    const nome = row.getValue('display_name') as string;
    return nome || '-';
  },
  enableHiding: true,
  size: 250,
});
