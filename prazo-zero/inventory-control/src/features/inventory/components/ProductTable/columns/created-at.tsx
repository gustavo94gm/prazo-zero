import { createColumnHelper } from '@tanstack/react-table';
import type { Product } from '@/features/inventory/types';
import { SortButton } from '@/shared/components/data-table/SortButton';
import { formatPostgresDateTime } from '@/shared/utils';

const columnHelper = createColumnHelper<Product>();

export const createdAtColumn = columnHelper.accessor('created_at', {
  header: ({ column }) => <SortButton column={column}>Criado em</SortButton>,
  cell: ({ row }) => {
    const date = row.getValue('created_at') as string;
    if (!date) return '-';
    return formatPostgresDateTime(date);
  },
  size: 150,
  enableHiding: true,
});
