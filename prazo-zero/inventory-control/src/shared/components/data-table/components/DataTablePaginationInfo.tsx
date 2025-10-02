import type { Table as TanstackTable } from '@tanstack/react-table';
import { Input } from '@/shared/components/ui/input';

interface DataTablePaginationProps<TData> {
  table: TanstackTable<TData>;
}

export function DataTablePaginationInfo<TData>({
  table,
}: DataTablePaginationProps<TData>) {
  const pageIndex = table.getState().pagination.pageIndex;
  const pageCount = table.getPageCount();

  return (
    <div className='flex items-center space-x-2'>
      <p className='text-sm text-muted-foreground'>
        Página {pageIndex + 1} de {pageCount}
      </p>
      <div className='flex items-center space-x-1'>
        <Input
          className='h-8 w-16'
          type='number'
          min={1}
          max={pageCount}
          value={pageIndex + 1}
          onChange={(e) => {
            const page = e.target.value ? Number(e.target.value) - 1 : 0;
            if (page >= 0 && page < pageCount) {
              table.setPageIndex(page);
            }
          }}
        />
        <p className='text-sm text-muted-foreground'>de {pageCount}</p>
      </div>
    </div>
  );
}
