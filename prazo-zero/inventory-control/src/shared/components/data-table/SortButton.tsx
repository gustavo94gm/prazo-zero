import type { Column } from '@tanstack/react-table';
import {
  LuArrowUpDown,
  LuArrowDownNarrowWide,
  LuArrowUpNarrowWide,
} from 'react-icons/lu';
import { Button } from '@/shared/components/ui/button';

interface SortButtonProps<TData> {
  column: Column<TData, unknown>;
  children: React.ReactNode;
}

export function SortButton<TData>({
  column,
  children,
}: SortButtonProps<TData>) {
  return (
    <Button
      variant='ghost'
      onClick={() => {
        const currentSort = column.getIsSorted();
        if (!currentSort) {
          column.toggleSorting(false);
        } else if (currentSort === 'asc') {
          column.toggleSorting(true);
        } else {
          column.clearSorting();
        }
      }}
      className='hover:bg-transparent'
    >
      {children}
      <div className='ml-2 h-4 w-4'>
        {column.getIsSorted() === 'asc' ? (
          <LuArrowUpNarrowWide className='h-4 w-4' />
        ) : column.getIsSorted() === 'desc' ? (
          <LuArrowDownNarrowWide className='h-4 w-4' />
        ) : (
          <LuArrowUpDown className='h-4 w-4 opacity-50' />
        )}
      </div>
    </Button>
  );
}
