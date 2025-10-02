import { EditableDateCell } from '@/features/inventory/components/EditableDateCell';
import { useExpiryDateStore } from '@/features/inventory/store/expiry-date';
import type { Product } from '@/features/inventory/types';

interface ExpiryDateCellProps {
  product: Product;
}

export function ExpiryDateCell({ product }: ExpiryDateCellProps) {
  const { getExpiryDate, setExpiryDate } = useExpiryDateStore();

  const savedDate = getExpiryDate(product.id);

  const handleSave = (productId: string, date: string) => {
    setExpiryDate(productId, date);
  };

  return (
    <EditableDateCell
      productId={product.id}
      initialValue={savedDate}
      onSave={handleSave}
    />
  );
}
