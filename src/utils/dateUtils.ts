import { differenceInDays, startOfDay } from 'date-fns'

export function calculateDaysUntilExpiration(expirationDate: string | Date): number {
  const today = startOfDay(new Date())
  const expDate = new Date(expirationDate)
  const normalizedExpDate = new Date(
    expDate.getUTCFullYear(),
    expDate.getUTCMonth(),
    expDate.getUTCDate()
  )
  return differenceInDays(normalizedExpDate, today)
}

export function normalizeDate(date: Date | string): Date {
  const d = new Date(date)
  return new Date(
    d.getUTCFullYear(),
    d.getUTCMonth(),
    d.getUTCDate()
  )
}