import { EditableDateCell } from '@/features/inventory/components/EditableDateCell';
import { useUpdateProductExpiryDate } from '@/features/inventory/hooks';
import { useActiveCompany } from '@/hooks/useActiveCompany';
import type { Product } from '@/features/inventory/types';

interface ExpiryDateCellProps {
  product: Product;
}

export function ExpiryDateCell({ product }: ExpiryDateCellProps) {
  const { activeCompanyId } = useActiveCompany();
  const mutation = useUpdateProductExpiryDate();

  const handleSave = (productId: string, date: string) => {
    if (!activeCompanyId) {
      console.error('No active company selected');
      return;
    }

    mutation.mutate({
      productId,
      companyId: activeCompanyId,
      expiryDate: date,
    });
  };

  const initialValue =
    product.observation ||
    (product.inventories && product.inventories.length > 0
      ? product.inventories.reduce((soonest, current) => {
          if (!soonest.expiry_date) return current;
          if (!current.expiry_date) return soonest;
          return new Date(current.expiry_date) < new Date(soonest.expiry_date)
            ? current
            : soonest;
        }).expiry_date
      : undefined);

  return (
    <EditableDateCell
      productId={product.id}
      initialValue={initialValue}
      onSave={handleSave}
      error={mutation.error?.message}
    />
  );
}
