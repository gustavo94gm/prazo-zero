import { createColumnHelper } from '@tanstack/react-table';
import type { Product } from '@/features/inventory/types';
import { SortButton } from '@/shared/components/data-table/SortButton';

const columnHelper = createColumnHelper<Product>();

export const weightColumn = columnHelper.accessor('weight', {
  header: ({ column }) => <SortButton column={column}>Peso (kg)</SortButton>,
  cell: ({ row }) => {
    const peso = row.getValue('weight') as number | undefined;
    if (!peso || peso <= 0) return '-';

    return Number(peso).toLocaleString('pt-BR', {
      minimumFractionDigits: Number.isInteger(peso) ? 0 : 1,
      maximumFractionDigits: 3,
    });
  },
  size: 120,
  enableHiding: true,
});
