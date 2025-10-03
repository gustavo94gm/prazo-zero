import { createColumnHelper } from '@tanstack/react-table';
import type { Product } from '@/features/inventory/types';
import { SortButton } from '@/shared/components/data-table/SortButton';

const columnHelper = createColumnHelper<Product>();

export const stockColumn = columnHelper.accessor('total_stock', {
  header: ({ column }) => <SortButton column={column}>Estoque</SortButton>,
  cell: ({ row }) => {
    const estoque = row.getValue('total_stock') as number;

    let statusClass = '';
    if (estoque > 0) {
      statusClass = 'text-green-800 font-medium';
    }

    const displayValue = estoque ? estoque.toFixed(0) : '-';

    return (
      <div className='flex items-center gap-2'>
        <span className={statusClass}>{displayValue}</span>
      </div>
    );
  },
  size: 150,
  enableHiding: true,
});
