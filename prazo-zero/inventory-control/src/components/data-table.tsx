import {
  type ColumnDef,
  flexRender,
  getCoreRowModel,
  useReactTable,
  getPaginationRowModel,
  getSortedRowModel,
  type SortingState,
  getFilteredRowModel,
  type ColumnFiltersState,
  type ColumnResizeMode,
  type Table as TanstackTable,
} from '@tanstack/react-table';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from './ui/table';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { useState, useEffect, memo } from 'react';
import {
  LuArrowBigLeft,
  LuArrowBigRight,
  LuArrowBigRightDash,
  LuArrowBigLeftDash,
} from 'react-icons/lu';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';
import { ColumnVisibility } from './column-visibility';
import { useTablePreferences } from '../hooks/useTablePreferences';
import { useAlertDays } from '../hooks/useAlertDays';
import type { Product } from '../types/product';
import { useProductStore } from '../store/useProductStore';
import { createColumnHelper } from '@tanstack/react-table';

export interface DataTableProps<TData, TValue = unknown> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  isLoading?: boolean;
}

const PaginationControls = <TData,>({
  table,
}: {
  table: TanstackTable<TData>;
}) => (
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

const MemoizedPaginationControls = memo(
  PaginationControls
) as typeof PaginationControls;

PaginationControls.displayName = 'PaginationControls';

const FilterControls = memo(
  ({
    table,
    alertDaysInput,
    handleAlertDaysChange,
    saveAlertDays,
  }: {
    table: TanstackTable<Product>;
    alertDaysInput: string;
    handleAlertDaysChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    saveAlertDays: (days: number) => void;
  }) => (
    <div className='flex items-center gap-2'>
      <Input
        placeholder='Filtrar produtos...'
        value={
          (table.getColumn('nome_do_produto')?.getFilterValue() as string) ?? ''
        }
        onChange={(event) =>
          table.getColumn('nome_do_produto')?.setFilterValue(event.target.value)
        }
        className='max-w-sm'
      />
      <Select
        value={
          (table.getColumn('statusProduto')?.getFilterValue() as string) ??
          'todos'
        }
        onValueChange={(value) => {
          table
            .getColumn('statusProduto')
            ?.setFilterValue(value === 'todos' ? '' : value);
        }}
      >
        <SelectTrigger>
          <SelectValue placeholder='Filtrar por estado' />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value='todos'>Todos os estados</SelectItem>
          <SelectItem value='vencido'>Vencidos</SelectItem>
          <SelectItem value='vence em breve'>Vence em breve</SelectItem>
          <SelectItem value='ok'>OK</SelectItem>
        </SelectContent>
      </Select>
      <ColumnVisibility table={table} />
      <div className='flex items-center gap-2 w-full'>
        <Input
          type='number'
          min={1}
          value={alertDaysInput}
          onChange={handleAlertDaysChange}
          onBlur={() => {
            if (!alertDaysInput || parseInt(alertDaysInput) <= 0) {
              saveAlertDays(14);
            }
          }}
          className='w-20'
          placeholder='14'
        />
        <span className='text-sm text-muted-foreground'>Dias de alerta</span>
      </div>
    </div>
  )
);

FilterControls.displayName = 'FilterControls';

// Define the row type
const columnHelper = createColumnHelper<Product>();

// Example column definitions
const columns = [
  columnHelper.accessor('nome_do_produto', {
    header: 'Nome do Produto',
    cell: (info) => info.getValue(),
  }),
  columnHelper.accessor('data_de_validade', {
    header: 'Data de Validade',
    cell: (info) => info.getValue() || '-',
  }),
  columnHelper.accessor('produto_ean', {
    header: 'EAN',
    cell: (info) => info.getValue(),
  }),
  columnHelper.accessor('lote', {
    header: 'Lote',
    cell: (info) => info.getValue(),
  }),
  columnHelper.accessor('quantidade_em_estoque', {
    header: 'Quantidade em Estoque',
    cell: (info) => `${info.getValue()} unidades`,
  }),
  columnHelper.accessor('data_de_cadastro', {
    header: 'Data de Cadastro',
    cell: (info) => new Date(info.getValue()).toLocaleDateString(),
  }),
  columnHelper.accessor('peso', {
    header: 'Peso',
    cell: (info) => `${info.getValue()} kg`,
  }),
];

export function DataTable<TValue>(props: DataTableProps<Product, TValue>) {
  const { data, isLoading: propsIsLoading } = props;
  const [mounted, setMounted] = useState(false);
  const { preferences, savePreferences } = useTablePreferences('produtos');
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [rowSelection, setRowSelection] = useState({});
  const [pageSize, setPageSize] = useState(preferences.pageSize);
  const [pageIndex, setPageIndex] = useState(0);
  const [columnVisibility, setColumnVisibility] = useState(
    preferences.columnVisibility
  );
  const [columnResizeMode] = useState<ColumnResizeMode>('onChange');
  const { alertDays, saveAlertDays } = useAlertDays();
  const [alertDaysInput, setAlertDaysInput] = useState(alertDays.toString());
  const storeIsLoading = useProductStore((state) => state.isLoading);

  // Use propsIsLoading if provided, otherwise fall back to store loading state
  const isLoading =
    propsIsLoading !== undefined ? propsIsLoading : storeIsLoading;

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      savePreferences({
        pageSize,
        columnVisibility,
      });
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [pageSize, columnVisibility, savePreferences]);

  useEffect(() => {
    setAlertDaysInput(alertDays.toString());
  }, [alertDays]);

  const handleAlertDaysChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setAlertDaysInput(value);

    const days = parseInt(value);
    if (!isNaN(days) && days > 0) {
      saveAlertDays(days);
    }
  };

  const table = useReactTable({
    data,
    columns, // Ensure `columns` is passed here
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onRowSelectionChange: setRowSelection,
    onColumnVisibilityChange: setColumnVisibility,
    enableRowSelection: true,
    columnResizeMode,
    enableColumnResizing: true,
    state: {
      sorting,
      columnFilters,
      rowSelection,
      columnVisibility,
      pagination: {
        pageSize,
        pageIndex,
      },
    },
    onPaginationChange: (updater) => {
      if (typeof updater === 'function') {
        const newState = updater({
          pageIndex,
          pageSize,
        });
        setPageIndex(newState.pageIndex);
        setPageSize(newState.pageSize);
      }
    },
    meta: {
      alertDays,
    },
    initialState: {
      columnFilters: [
        {
          id: 'data_de_validade',
          value: '2025-08-22', // Example filter for products expiring soon
        },
      ],
    },
  });

  if (!mounted) {
    return null;
  }

  return (
    <div className='space-y-4'>
      <div className='flex items-center justify-between py-4 max-sm:flex-col max-sm:space-y-2'>
        <FilterControls
          table={table}
          alertDaysInput={alertDaysInput}
          handleAlertDaysChange={handleAlertDaysChange}
          saveAlertDays={saveAlertDays}
        />
        <div className='flex items-center space-x-2'>
          <p className='text-sm text-muted-foreground'>Produtos por página</p>
          <Select
            value={`${pageSize}`}
            onValueChange={(value) => {
              setPageSize(value === 'all' ? data.length : Number(value));
              setPageIndex(0);
            }}
          >
            <SelectTrigger className='h-8 w-[70px]'>
              <SelectValue placeholder={pageSize} />
            </SelectTrigger>
            <SelectContent side='top'>
              {[5, 10, 20, 30, 40, 50].map((size) => (
                <SelectItem key={size} value={`${size}`}>
                  {size}
                </SelectItem>
              ))}
              <SelectItem value='all'>Todos</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className='rounded-md border'>
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead
                    key={header.id}
                    style={{
                      width: header.getSize(),
                      position: 'relative',
                    }}
                  >
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                    <div
                      onMouseDown={header.getResizeHandler()}
                      onTouchStart={header.getResizeHandler()}
                      className={`absolute right-0 top-0 h-full w-1 cursor-col-resize select-none touch-none bg-neutral-200 opacity-0 hover:opacity-100
                        ${
                          header.column.getIsResizing()
                            ? 'bg-primary opacity-100'
                            : ''
                        }`}
                    />
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className='h-24 text-center'
                >
                  <div className='flex justify-center items-center space-x-2'>
                    <div className='h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent'></div>
                    <span>Carregando produtos...</span>
                  </div>
                </TableCell>
              </TableRow>
            ) : table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && 'selected'}
                  className='cursor-pointer'
                  onClick={() => row.toggleSelected()}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell
                      key={cell.id}
                      style={{
                        width: cell.column.getSize(),
                      }}
                      className='border-x first:border-l-0 last:border-r-0'
                    >
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className='h-24 text-center'
                >
                  Nenhum resultado encontrado.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <div className='flex items-center justify-between space-x-2 py-4 max-sm:flex-col max-sm:space-y-2'>
        <div className='flex items-center space-x-2'>
          <p className='text-sm text-muted-foreground'>
            Página {table.getState().pagination.pageIndex + 1} de{' '}
            {table.getPageCount()}
          </p>
          <div className='flex items-center space-x-1'>
            <Input
              className='h-8 w-16'
              type='number'
              min={1}
              max={table.getPageCount()}
              value={pageIndex + 1}
              onChange={(e) => {
                const page = e.target.value ? Number(e.target.value) - 1 : 0;
                if (page >= 0 && page < table.getPageCount()) {
                  setPageIndex(page);
                }
              }}
            />
            <p className='text-sm text-muted-foreground'>
              de {table.getPageCount()}
            </p>
          </div>
        </div>
        <MemoizedPaginationControls table={table} />
      </div>
    </div>
  );
}
