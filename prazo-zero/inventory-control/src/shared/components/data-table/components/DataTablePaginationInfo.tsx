import type { Table as TanstackTable } from '@tanstack/react-table';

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
        Você está na página {pageIndex + 1} de {pageCount}
      </p>
    </div>
  );
}
