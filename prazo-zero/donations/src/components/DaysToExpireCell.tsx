import type { Product } from '@prazo-zero/api';
import { Badge, type BadgeProps } from '@prazo-zero/design-system';
import { calculateDaysUntilExpiration } from '@/lib/date';
import { useNotificationDaysBeforeExpiry } from '@/hooks/useNotificationDaysBeforeExpiry';

interface DaysToExpireCellProps {
  product: Product;
}

export function DaysToExpireCell({ product }: DaysToExpireCellProps) {
  const notificationDaysBeforeExpiry = useNotificationDaysBeforeExpiry();
  const dateToUse = product.observation || undefined;

  if (!dateToUse) {
    return <span className='text-muted-foreground italic'>—</span>;
  }

  const days = calculateDaysUntilExpiration(dateToUse);

  let variant: BadgeProps['variant'] = 'product_expired_date_ok';
  let text = '';

  if (days < 0) {
    const d = Math.abs(days);
    variant = 'product_expired_date_danger';
    text = d === 1 ? `Produto vencido a 1 dia` : `Produto vencido a ${d} dias`;
  } else if (days === 0) {
    variant = 'product_expired_date_danger';
    text = 'Vence hoje';
  } else {
    const warningThreshold = Math.ceil(notificationDaysBeforeExpiry * 2);

    if (days <= notificationDaysBeforeExpiry) {
      variant = 'product_expired_date_danger';
    } else if (days <= warningThreshold) {
      variant = 'product_expired_date_warning';
    } else {
      variant = 'product_expired_date_ok';
    }

    text = days === 1 ? `Vence em 1 dia` : `Vence em ${days} dias`;
  }

  return (
    <Badge variant={variant} className='font-semibold'>
      {text}
    </Badge>
  );
}
