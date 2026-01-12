import { Input } from '@/components/ui/input';
import { useRef, useEffect } from 'react';
import { parseOTPFromClipboard } from '@/features/auth/utils';
import { OTP_LENGTH } from '@/core/config/constants';

interface OTPInputProps {
  otp: string[];
  setOTP: (otp: string[]) => void;
  disabled?: boolean;
  autoFocus?: boolean;
}

export function OTPInput({
  otp,
  setOTP,
  disabled = false,
  autoFocus = true,
}: OTPInputProps) {
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (autoFocus && inputRefs.current[0]) {
      inputRefs.current[0].focus();
    }
  }, [autoFocus]);

  const handleOTPChange = (index: number, value: string) => {
    if (value.length > 1) return;

    const newOTP = [...otp];
    newOTP[index] = value;
    setOTP(newOTP);

    if (value && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pastedText = e.clipboardData.getData('text');
    const newOTP = parseOTPFromClipboard(pastedText, OTP_LENGTH);

    setOTP(newOTP);

    const nextIndex = Math.min(
      newOTP.filter((digit) => digit !== '').length,
      OTP_LENGTH - 1
    );
    inputRefs.current[nextIndex]?.focus();
  };

  return (
    <div className='flex justify-center space-x-2'>
      {otp.map((digit, index) => (
        <Input
          key={index}
          ref={(el) => {
            inputRefs.current[index] = el;
          }}
          type='text'
          inputMode='numeric'
          maxLength={1}
          value={digit}
          onChange={(e) =>
            handleOTPChange(index, e.target.value.replace(/\D/g, ''))
          }
          onKeyDown={(e) => handleKeyDown(index, e)}
          onPaste={handlePaste}
          className='w-12 h-12 text-center text-lg font-medium'
          disabled={disabled}
        />
      ))}
    </div>
  );
}
