import {
  type ColumnDef,
  getCoreRowModel,
  useReactTable,
  getPaginationRowModel,
  getSortedRowModel,
  type SortingState,
  getFilteredRowModel,
  type ColumnFiltersState,
  type ColumnResizeMode,
} from '@tanstack/react-table';
import { Table } from '@/shared/components/ui/table';
import { useState, useEffect } from 'react';
import { PaginationControls } from '@/shared/components/data-table/';
import { FilterControls } from '@/shared/components/data-table/';
import {
  DataTableHeader,
  DataTableBody,
  TableToolbar,
  DataTablePaginationInfo,
} from '@/shared/components/data-table/components';
import { TABLE_CONFIG } from '@/core/config/constants';

export interface DataTableProps<TData, TValue = unknown> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  isLoading?: boolean;
  filterPlaceholder?: string;
}

export function DataTable<TData, TValue>(props: DataTableProps<TData, TValue>) {
  const { data, columns, isLoading: propsIsLoading, filterPlaceholder } = props;
  const [mounted, setMounted] = useState(false);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [rowSelection, setRowSelection] = useState({});
  const [globalFilter, setGlobalFilter] = useState('');
  const [pageSize, setPageSize] = useState<number>(
    TABLE_CONFIG.DEFAULT_PAGE_SIZE
  );
  const [pageIndex, setPageIndex] = useState<number>(0);
  const [columnVisibility, setColumnVisibility] = useState({});
  const [columnResizeMode] = useState<ColumnResizeMode>('onChange');

  const isLoading = propsIsLoading || false;

  useEffect(() => {
    setMounted(true);
  }, []);

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onGlobalFilterChange: setGlobalFilter,
    onRowSelectionChange: setRowSelection,
    onColumnVisibilityChange: setColumnVisibility,
    enableRowSelection: true,
    columnResizeMode,
    enableColumnResizing: true,
    state: {
      sorting,
      columnFilters,
      globalFilter,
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
  });

  const handlePageSizeChange = (size: number) => {
    setPageSize(size);
    setPageIndex(0);
  };

  if (!mounted) {
    return null;
  }

  return (
    <div className='space-y-4'>
      <div className='flex items-center justify-between py-4 max-sm:flex-col max-sm:space-y-2'>
        <FilterControls table={table} filterPlaceholder={filterPlaceholder} />
        <TableToolbar<TData>
          table={table}
          totalRows={data.length}
          onPageSizeChange={handlePageSizeChange}
        />
      </div>
      <div className='rounded-md border'>
        <Table>
          <DataTableHeader<TData> table={table} />
          <DataTableBody<TData, TValue>
            table={table}
            columns={columns}
            isLoading={isLoading}
          />
        </Table>
      </div>
      <div className='flex items-center justify-between space-x-2 py-4 max-sm:flex-col max-sm:space-y-2'>
        <DataTablePaginationInfo<TData> table={table} />
        <PaginationControls<TData> table={table} />
      </div>
    </div>
  );
}
