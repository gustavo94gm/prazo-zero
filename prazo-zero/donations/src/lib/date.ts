import { differenceInDays, startOfDay, parseISO, format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export function calculateDaysUntilExpiration(expirationDate: string | Date): number {
  const today = startOfDay(new Date());
  try {
    const expDate = new Date(expirationDate);
    if (isNaN(expDate.getTime())) return 0;
    const normalizedExpDate = new Date(
      expDate.getUTCFullYear(),
      expDate.getUTCMonth(),
      expDate.getUTCDate()
    );
    return differenceInDays(normalizedExpDate, today);
  } catch {
    return 0;
  }
}

export function formatDateBR(date: string | Date | undefined): string {
  if (!date) return '-';
  try {
    const d = typeof date === 'string' ? parseISO(date) : date;
    return format(d, 'dd/MM/yyyy', { locale: ptBR });
  } catch {
    return String(date) || '-';
  }
}
