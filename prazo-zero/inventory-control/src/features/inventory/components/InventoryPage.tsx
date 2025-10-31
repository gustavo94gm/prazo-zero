import { ProductTable } from '@/features/inventory/components/ProductTable';

export function InventoryPage() {
  return (
    <div className='space-y-6'>
      <div>
        <h1 className='text-3xl font-bold'>Controle de Inventário</h1>
        <p className='text-muted-foreground'>
          Gerencie todos os seus produtos cadastrados no sistema
        </p>
      </div>
      <ProductTable />
    </div>
  );
}
