import type { Table as TanstackTable, ColumnDef } from '@tanstack/react-table';
import { flexRender } from '@tanstack/react-table';
import {
  TableBody as ShadcnTableBody,
  TableCell,
  TableRow,
} from '@prazo-zero/design-system';

interface DataTableBodyProps<TData, TValue = unknown> {
  table: TanstackTable<TData>;
  columns: ColumnDef<TData, TValue>[];
  isLoading: boolean;
}

export function DataTableBody<TData, TValue = unknown>({
  table,
  columns,
  isLoading,
}: DataTableBodyProps<TData, TValue>) {
  if (isLoading) {
    return (
      <ShadcnTableBody>
        <TableRow>
          <TableCell colSpan={columns.length} className='h-24 text-center'>
            <div className='flex justify-center items-center space-x-2'>
              <div className='h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent' />
              <span>Carregando dados...</span>
            </div>
          </TableCell>
        </TableRow>
      </ShadcnTableBody>
    );
  }

  const rows = table.getRowModel().rows;

  if (!rows?.length) {
    return (
      <ShadcnTableBody>
        <TableRow>
          <TableCell colSpan={columns.length} className='h-24 text-center'>
            Nenhum resultado encontrado.
          </TableCell>
        </TableRow>
      </ShadcnTableBody>
    );
  }

  return (
    <ShadcnTableBody>
      {rows.map((row) => (
        <TableRow
          key={row.id}
          data-state={row.getIsSelected() && 'selected'}
          className={row.getCanSelect() ? 'cursor-pointer' : 'opacity-60 cursor-not-allowed'}
          onClick={() => {
            if (row.getCanSelect()) row.toggleSelected();
          }}
          title={row.getCanSelect() ? undefined : 'Produto vencido ou vence hoje — seleção desabilitada'}
        >
          {row.getVisibleCells().map((cell) => (
            <TableCell
              key={cell.id}
              style={{ width: cell.column.getSize() }}
              className='border-x first:border-l-0 last:border-r-0'
            >
              {flexRender(cell.column.columnDef.cell, cell.getContext())}
            </TableCell>
          ))}
        </TableRow>
      ))}
    </ShadcnTableBody>
  );
}
