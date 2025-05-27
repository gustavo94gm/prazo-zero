export function validateEANChecksum(ean: string): boolean {
  if (!/^\d{13}$/.test(ean)) {
    return false;
  }

  const digits = ean.split('').map(Number);
  const checkDigit = digits.pop()!;
  
  let sum = 0;
  for (let i = 0; i < 12; i++) {
    sum += digits[i] * (i % 2 === 0 ? 1 : 3);
  }
  
  const calculatedCheckDigit = (10 - (sum % 10)) % 10;
  return calculatedCheckDigit === checkDigit;
}

export function formatEAN(ean: string): string {
  return ean.replace(/\D/g, '').slice(0, 13);
}

export function isValidEAN(ean: string): boolean {
  const cleanEAN = formatEAN(ean);
  return cleanEAN.length === 13 && validateEANChecksum(cleanEAN);
}
