import { useEffect, useState, useMemo } from 'react';
import { fetchAwiseProducts, type Product, ApiError } from '@prazo-zero/api';
import { useActiveCompany } from '@/hooks/useActiveCompany';
import {
  type SortingState,
  type ColumnFiltersState,
  type ColumnDef,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  useReactTable,
  createColumnHelper,
} from '@tanstack/react-table';
import {
  Button,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
  Table,
} from '@prazo-zero/design-system';
import { SortButton } from '@/components/data-table/SortButton';
import { DataTableHeader } from '@/components/data-table/DataTableHeader';
import { DataTableBody } from '@/components/data-table/DataTableBody';
import { FilterControls } from '@/components/data-table/FilterControls';
import { TableToolbar } from '@/components/data-table/TableToolbar';
import { DataTablePaginationInfo } from '@/components/data-table/DataTablePaginationInfo';
import { PaginationControls } from '@/components/data-table/PaginationControls';
import { DaysToExpireCell } from '@/components/DaysToExpireCell';
import { formatDateBR, calculateDaysUntilExpiration } from '@/lib/date';

interface ProductSelectionProps {
  selectedProducts: Product[];
  onSelectProducts: (products: Product[]) => void;
  onNext: () => void;
}

export default function ProductSelection({
  onSelectProducts,
  onNext,
}: ProductSelectionProps) {
  const { activeCompanyId } = useActiveCompany();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [rowSelection, setRowSelection] = useState<Record<string, boolean>>({});
  const [globalFilter, setGlobalFilter] = useState('');
  const [pageSize, setPageSize] = useState<number>(10);
  const [pageIndex, setPageIndex] = useState<number>(0);
  const [columnVisibility, setColumnVisibility] = useState({});

  useEffect(() => {
    if (!activeCompanyId) {
      setError('Selecione uma empresa primeiro');
      return;
    }
    let cancelled = false;
    setLoading(true);
    fetchAwiseProducts(activeCompanyId)
      .then((items) => {
        if (!cancelled) {
          setProducts(items);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            err instanceof ApiError ? err.message : 'Erro ao carregar produtos'
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const columnHelper = useMemo(() => createColumnHelper<Product>(), []);

  const columns = useMemo<ColumnDef<Product, any>[]>(
    () => [
      columnHelper.accessor('display_name', {
        header: ({ column }) => <SortButton column={column}>Produto</SortButton>,
        cell: ({ row }) => (
          <div className='font-medium'>
            {row.original.display_name || row.original.name}
          </div>
        ),
        size: 260,
      }),
      columnHelper.accessor('total_stock', {
        header: ({ column }) => <SortButton column={column}>Estoque</SortButton>,
        cell: ({ row }) => {
          const estoque = row.original.total_stock;
          const statusClass = estoque > 0 ? 'text-green-800 font-medium' : '';
          return (
            <span className={statusClass}>
              {typeof estoque === 'number' ? estoque.toFixed(0) : '-'}
            </span>
          );
        },
        size: 110,
      }),
      columnHelper.accessor((p) => {
        const variations = p?.variations && Object.keys(p.variations).length > 0
          ? Object.values(p.variations)[0]
          : undefined;
        return variations ?? undefined;
      }, {
        id: 'batch_number',
        header: ({ column }) => <SortButton column={column}>Lote</SortButton>,
        cell: ({ row }) => {
          const p = row.original;
          const variation = p?.variations && Object.keys(p.variations).length > 0
            ? Object.values(p.variations)[0]
            : undefined;
          return variation || '-';
        },
        size: 120,
      }),
      columnHelper.accessor((p) => p.observation || undefined, {
        id: 'expiry_date',
        header: ({ column }) => <SortButton column={column}>Vencimento</SortButton>,
        cell: ({ row }) => {
          const date = row.original.observation;
          return date ? formatDateBR(date) : '-';
        },
        size: 160,
      }),
      columnHelper.display({
        id: 'days_to_expire',
        header: ({ column }) => <SortButton column={column}>Dias para vencer</SortButton>,
        cell: ({ row }) => <DaysToExpireCell product={row.original} />,
        size: 160,
      }),
    ],
    [columnHelper]
  );

  const table = useReactTable({
    data: products,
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
    enableRowSelection: (row) => {
      const p = row.original as Product;
      const date = p.observation;
      const hasStock = typeof p.total_stock === 'number' ? p.total_stock > 0 : false;
      if (!date) return hasStock;
      const days = calculateDaysUntilExpiration(date);
      return days > 0 && hasStock;
    },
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
        const newState = updater({ pageIndex, pageSize });
        setPageIndex(newState.pageIndex);
        setPageSize(newState.pageSize);
      }
    },
  });

  const handlePageSizeChange = (size: number) => {
    setPageSize(size);
    setPageIndex(0);
  };

  const selectedProducts = table
    .getSelectedRowModel()
    .rows.map((row) => row.original);

  const handleNext = () => {
    onSelectProducts(selectedProducts);
    onNext();
  };

  if (loading) {
    return (
      <Card>
        <CardContent className='pt-6'>
          <div className='text-center text-gray-500'>
            Carregando produtos...
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className='pt-6'>
          <div className='text-center text-red-600'>Erro: {error}</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Seleção de Produtos</CardTitle>
        <CardDescription>Selecione os produtos que deseja doar</CardDescription>
      </CardHeader>
      <CardContent>
        <div className='space-y-4'>
          <div className='flex items-center justify-between py-2 max-sm:flex-col max-sm:space-y-2'>
            <FilterControls table={table} filterPlaceholder='Filtrar produtos...' />
            <TableToolbar
              table={table}
              totalRows={products.length}
              onPageSizeChange={handlePageSizeChange}
            />
          </div>
          <div className='rounded-md border'>
            <Table>
              <DataTableHeader table={table} />
              <DataTableBody table={table} columns={columns} isLoading={loading} />
            </Table>
          </div>
          <div className='flex items-center justify-between space-x-2 py-2 max-sm:flex-col max-sm:space-y-2'>
            <div className='flex flex-col sm:flex-row sm:items-center sm:space-x-4 text-sm text-muted-foreground'>
              <DataTablePaginationInfo table={table} />
              <span className='mt-1 sm:mt-0'>Selecionados: {selectedProducts.length}</span>
            </div>
            <PaginationControls table={table} />
          </div>
        </div>
      </CardContent>
      <CardFooter className='flex justify-end'>
        <Button onClick={handleNext} disabled={selectedProducts.length === 0}>
          Próximo
        </Button>
      </CardFooter>
    </Card>
  );
}
