import { OTP_LENGTH } from '@/core/config/constants';

export function validateOTP(otp: string[]): boolean {
  return otp.every((digit) => digit !== '') && otp.length === OTP_LENGTH;
}

export function parseOTPFromClipboard(
  text: string,
  maxLength: number = OTP_LENGTH
): string[] {
  const cleaned = text.replace(/\D/g, '').slice(0, maxLength);
  const result = new Array(maxLength).fill('');

  for (let i = 0; i < maxLength; i++) {
    result[i] = cleaned[i] || '';
  }

  return result;
}
