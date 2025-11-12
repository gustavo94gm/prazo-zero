import { differenceInDays, startOfDay, format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export function calculateDaysUntilExpiration(
  expirationDate: string | Date
): number {
  const today = startOfDay(new Date());

  try {
    const expDate = new Date(expirationDate);

    if (isNaN(expDate.getTime())) {
      console.warn('Data de validade inválida:', expirationDate);
      return 0;
    }

    const normalizedExpDate = new Date(
      expDate.getUTCFullYear(),
      expDate.getUTCMonth(),
      expDate.getUTCDate()
    );
    return differenceInDays(normalizedExpDate, today);
  } catch (error) {
    console.error('Erro ao calcular dias até expiração:', error);
    return 0;
  }
}

export function normalizeDate(date: Date | string): Date {
  try {
    if (!date) {
      console.warn('Data nula ou undefined fornecida para normalizeDate');
      return new Date();
    }

    const d = new Date(date);

    if (isNaN(d.getTime())) {
      console.warn('Data inválida fornecida para normalizeDate:', date);
      return new Date();
    }

    return new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
  } catch (error) {
    console.error('Erro ao normalizar data:', error);
    return new Date();
  }
}

export function formatDateBR(date: string | Date): string {
  try {
    if (!date) return '-';

    const parsedDate = typeof date === 'string' ? parseISO(date) : date;
    return format(parsedDate, 'dd/MM/yyyy', { locale: ptBR });
  } catch (error) {
    console.error('Erro ao formatar data:', error, date);
    return String(date) || '-';
  }
}

export function formatPostgresDate(pgDate: string): string {
  try {
    if (!pgDate) return '-';

    let parts: string[];
    if (pgDate.includes('T')) {
      parts = pgDate.split('T')[0].split('-');
    } else {
      parts = pgDate.split('-');
    }

    if (parts.length !== 3) return pgDate;

    const [year, month, day] = parts;
    return `${day}/${month}/${year}`;
  } catch (error) {
    console.error('Erro ao formatar data PostgreSQL:', error, pgDate);
    return pgDate || '-';
  }
}

export function isValidDate(date: unknown): boolean {
  if (!date) return false;

  try {
    const d = new Date(date as string | Date);
    return !isNaN(d.getTime());
  } catch {
    return false;
  }
}

export function formatPostgresDateTime(pgDate: string): string {
  try {
    if (!pgDate) return '-';

    const isUTC = /(Z|\+00:00)$/.test(pgDate);

    const dateObj = new Date(pgDate);
    if (isNaN(dateObj.getTime())) return pgDate;

    const adjusted = isUTC
      ? new Date(dateObj.getTime() - 3 * 60 * 60 * 1000)
      : dateObj;

    const day = String(adjusted.getUTCDate()).padStart(2, '0');
    const month = String(adjusted.getUTCMonth() + 1).padStart(2, '0');
    const year = adjusted.getUTCFullYear();
    const hours = String(adjusted.getUTCHours()).padStart(2, '0');
    const minutes = String(adjusted.getUTCMinutes()).padStart(2, '0');

    return `${day}/${month}/${year} ${hours}:${minutes}`;
  } catch (error) {
    console.error(
      'Erro ao formatar data e hora PostgreSQL (Brasília):',
      error,
      pgDate
    );
    return pgDate || '-';
  }
}

export function formatDate(dateString: string): string {
  try {
    if (!dateString) return '-';

    if (dateString.includes('/')) return dateString;

    const parts = dateString.split('-');
    if (parts.length !== 3) return dateString;

    const [year, month, day] = parts;
    return `${day}/${month}/${year}`;
  } catch (error) {
    console.error('Erro ao formatar data:', error, dateString);
    return dateString || '-';
  }
}

export function toInputDate(dateString: string): string {
  try {
    if (!dateString) return '';

    const trimmed = dateString.trim();
    if (trimmed === '-') return '';

    if (dateString.includes('-') && dateString.length === 10) return dateString;

    const parts = dateString.split('/');
    if (parts.length !== 3) return dateString;

    const [day, month, year] = parts;
    return `${year}-${month}-${day}`;
  } catch (error) {
    console.error('Erro ao converter data:', error, dateString);
    return '';
  }
}
