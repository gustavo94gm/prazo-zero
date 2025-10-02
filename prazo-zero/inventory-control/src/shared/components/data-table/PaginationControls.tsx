import { memo } from 'react';
import type { Table as TanstackTable } from '@tanstack/react-table';
import { Button } from '@/shared/components/ui/button';
import {
  LuArrowBigLeft,
  LuArrowBigRight,
  LuArrowBigRightDash,
  LuArrowBigLeftDash,
} from 'react-icons/lu';

interface PaginationControlsProps<TData> {
  table: TanstackTable<TData>;
}

function PaginationControlsComponent<TData>({
  table,
}: PaginationControlsProps<TData>) {
  return (
    <div className='flex items-center space-x-2'>
      <p className='text-sm text-muted-foreground'>
        Total de produtos cadastrados: {table.getFilteredRowModel().rows.length}
      </p>
      <Button
        variant='outline'
        size='sm'
        onClick={() => table.setPageIndex(0)}
        disabled={!table.getCanPreviousPage()}
      >
        <LuArrowBigLeftDash className='h-4 w-4' />
      </Button>
      <Button
        variant='outline'
        size='sm'
        onClick={() => table.previousPage()}
        disabled={!table.getCanPreviousPage()}
      >
        <LuArrowBigLeft className='h-4 w-4' />
      </Button>
      <Button
        variant='outline'
        size='sm'
        onClick={() => table.nextPage()}
        disabled={!table.getCanNextPage()}
      >
        <LuArrowBigRight className='h-4 w-4' />
      </Button>
      <Button
        variant='outline'
        size='sm'
        onClick={() => table.setPageIndex(table.getPageCount() - 1)}
        disabled={!table.getCanNextPage()}
      >
        <LuArrowBigRightDash className='h-4 w-4' />
      </Button>
    </div>
  );
}

PaginationControlsComponent.displayName = 'PaginationControls';

export const PaginationControls = memo(
  PaginationControlsComponent
) as typeof PaginationControlsComponent;
