import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPhoneBR(input: string): string {
  const digits = input.replace(/\D/g, '').slice(0, 11);
  const len = digits.length;

  if (len === 0) return '';
  if (len <= 2) return `(${digits}`;
  if (len <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (len <= 10) {
    const ddd = digits.slice(0, 2);
    const mid = digits.slice(2, len - 4);
    const end = digits.slice(len - 4);
    return `(${ddd}) ${mid}-${end}`;
  }
  const ddd = digits.slice(0, 2);
  const first = digits.slice(2, 7);
  const last = digits.slice(7, 11);
  return `(${ddd}) ${first}-${last}`;
}

export function isValidPhoneBR(input: string): boolean {
  const digits = input.replace(/\D/g, '');
  return digits.length === 10 || digits.length === 11;
}

export function extractDigits(input: string): string {
  return input.replace(/\D/g, '');
}
