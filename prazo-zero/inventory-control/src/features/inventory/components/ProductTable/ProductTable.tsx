import { useMemo } from 'react';
import { useInventoryProducts } from '@/features/inventory/hooks';
import { productColumns } from '@/features/inventory/components/ProductTable/columns';
import { DataTable } from '@/shared/components/data-table/DataTable';
import { useActiveCompany } from '@/hooks/useActiveCompany';

export function ProductTable() {
  const { activeCompanyId } = useActiveCompany();
  const { data, isLoading } = useInventoryProducts(activeCompanyId || '');

  const columns = useMemo(() => productColumns, []);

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
      <DataTable columns={columns} data={data} isLoading={isLoading} />
    </div>
  );
}
