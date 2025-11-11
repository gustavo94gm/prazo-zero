import { useEffect, useState } from 'react';
import { fetchAwiseProducts, type Product, ApiError } from '@prazo-zero/api';
import { useActiveCompany } from '@/hooks/useActiveCompany';
import {
  useReactTable,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  flexRender,
  type ColumnDef,
  type SortingState,
  type ColumnFiltersState,
} from '@tanstack/react-table';
import {
  Button,
  Input,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from '@prazo-zero/design-system';
import { ArrowBigLeft, ArrowBigRight } from 'lucide-react';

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

  const columns: ColumnDef<Product>[] = [
    {
      id: 'select',
      header: ({ table }) => (
        <input
          type='checkbox'
          checked={table.getIsAllRowsSelected()}
          onChange={table.getToggleAllRowsSelectedHandler()}
          className='cursor-pointer'
        />
      ),
      cell: ({ row }) => (
        <input
          type='checkbox'
          checked={row.getIsSelected()}
          onChange={row.getToggleSelectedHandler()}
          className='cursor-pointer'
        />
      ),
    },
    {
      accessorKey: 'display_name',
      header: 'Produto',
      cell: ({ row }) => (
        <div className='font-medium'>
          {row.original.display_name || row.original.name}
        </div>
      ),
    },
    {
      accessorKey: 'brand',
      header: 'Marca',
      cell: ({ row }) => (
        <div className='text-sm text-gray-600'>{row.original.brand || '-'}</div>
      ),
    },
    {
      accessorKey: 'total_stock',
      header: 'Estoque',
      cell: ({ row }) => (
        <div className='text-sm'>
          {row.original.total_stock} {row.original.unit}
        </div>
      ),
    },
  ];

  const table = useReactTable({
    data: products,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onRowSelectionChange: setRowSelection,
    state: {
      sorting,
      columnFilters,
      rowSelection,
    },
    initialState: {
      pagination: {
        pageSize: 10,
      },
    },
  });

  const handleNext = () => {
    const selected = table
      .getSelectedRowModel()
      .rows.map((row) => row.original);
    onSelectProducts(selected);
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
        <div className='mb-4 flex items-center gap-2'>
          <Input
            placeholder='Buscar produtos...'
            value={
              (table.getColumn('display_name')?.getFilterValue() as string) ??
              ''
            }
            onChange={(e) =>
              table.getColumn('display_name')?.setFilterValue(e.target.value)
            }
            className='max-w-sm'
          />
        </div>
        <div className='rounded-md border'>
          <Table>
            <TableHeader>
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                  {headerGroup.headers.map((header) => (
                    <TableHead key={header.id}>
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {table.getRowModel().rows.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={columns.length}
                    className='text-center text-gray-500'
                  >
                    Nenhum produto encontrado
                  </TableCell>
                </TableRow>
              ) : (
                table.getRowModel().rows.map((row) => (
                  <TableRow key={row.id}>
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id}>
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext()
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
        <div className='flex items-center justify-between mt-4'>
          <div className='text-sm text-gray-600'>
            {table.getFilteredSelectedRowModel().rows.length} de{' '}
            {table.getFilteredRowModel().rows.length} selecionado(s)
          </div>
          <div className='flex items-center gap-2'>
            <Button
              variant='outline'
              size='sm'
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
            >
              <ArrowBigLeft />
            </Button>
            <span className='text-sm text-gray-600'>
              Página {table.getState().pagination.pageIndex + 1} de{' '}
              {table.getPageCount()}
            </span>
            <Button
              variant='outline'
              size='sm'
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
            >
              <ArrowBigRight />
            </Button>
          </div>
        </div>
      </CardContent>
      <CardFooter className='flex justify-end'>
        <Button
          onClick={handleNext}
          disabled={table.getFilteredSelectedRowModel().rows.length === 0}
        >
          Próximo
        </Button>
      </CardFooter>
    </Card>
  );
}
