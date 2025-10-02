import type { Table as TanstackTable } from '@tanstack/react-table';
import { Input } from '@/shared/components/ui/input';
import { ColumnVisibility } from '@/shared/components/data-table/ColumnVisibility';

interface FilterControlsProps<TData> {
  table: TanstackTable<TData>;
  filterPlaceholder?: string;
}

export function FilterControls<TData>({
  table,
  filterPlaceholder = 'Filtrar...',
}: FilterControlsProps<TData>) {
  return (
    <div className='flex items-center gap-2 flex-row'>
      <Input
        placeholder={filterPlaceholder}
        value={(table.getState().globalFilter ?? '') as string}
        onChange={(event: React.ChangeEvent<HTMLInputElement>) =>
          table.setGlobalFilter(event.target.value)
        }
        className='max-w-sm'
      />
      <ColumnVisibility<TData> table={table} />
    </div>
  );
}
