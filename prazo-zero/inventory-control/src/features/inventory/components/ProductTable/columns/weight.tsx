import { createColumnHelper } from '@tanstack/react-table';
import type { Product } from '@/features/inventory/types';
import { SortButton } from '@/shared/components/data-table/SortButton';

const columnHelper = createColumnHelper<Product>();

export const weightColumn = columnHelper.accessor('weight', {
  header: ({ column }) => <SortButton column={column}>Peso (kg)</SortButton>,
  cell: ({ row }) => {
    const peso = row.getValue('weight') as number;
    return peso && peso > 0 ? peso.toFixed(3) : '-';
  },
  size: 120,
  enableHiding: true,
});
