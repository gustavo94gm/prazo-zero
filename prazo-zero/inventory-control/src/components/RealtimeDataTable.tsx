import { useState, useMemo } from 'react';
import { useProducts } from '../hooks/useProducts';
import { columns } from './columns';
import { DataTable } from './data-table';
import type { Product } from '../types/product';

export function RealtimeDataTable() {
  const [searchTerm] = useState('');
  const { data, isLoading } = useProducts();

  const filteredData = useMemo(
    () =>
      data.filter((item) =>
        (item.nome_do_produto || '')
          .toLowerCase()
          .includes(searchTerm.toLowerCase())
      ) as Product[],
    [data, searchTerm]
  );

  if (isLoading) {
    return (
      <div className='flex justify-center items-center h-64'>
        <div className='flex items-center space-x-2'>
          <div className='h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent'></div>
          <span>Carregando dados...</span>
        </div>
      </div>
    );
  }

  return (
    <div>
      <DataTable columns={columns} data={filteredData} isLoading={isLoading} />
    </div>
  );
}
