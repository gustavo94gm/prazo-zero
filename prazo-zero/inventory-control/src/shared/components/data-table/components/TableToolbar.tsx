import type { Table as TanstackTable } from '@tanstack/react-table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/components/ui/select';
import { TABLE_CONFIG } from '@/core/config/constants';

interface TableToolbarProps<TData> {
  table: TanstackTable<TData>;
  totalRows: number;
  onPageSizeChange: (size: number) => void;
}

export function TableToolbar<TData>({
  table,
  totalRows,
  onPageSizeChange,
}: TableToolbarProps<TData>) {
  const pageSize = table.getState().pagination.pageSize;

  return (
    <div className='flex items-center justify-end space-x-2'>
      <p className='text-sm text-muted-foreground'>Itens por página</p>
      <Select
        value={`${pageSize}`}
        onValueChange={(value) => {
          onPageSizeChange(value === 'all' ? totalRows : Number(value));
        }}
      >
        <SelectTrigger className='h-8 w-[70px]'>
          <SelectValue placeholder={pageSize} />
        </SelectTrigger>
        <SelectContent side='top'>
          {TABLE_CONFIG.PAGE_SIZE_OPTIONS.map((size) => (
            <SelectItem key={size} value={`${size}`}>
              {size}
            </SelectItem>
          ))}
          <SelectItem value='all'>Todos</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
