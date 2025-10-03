import { LuX } from 'react-icons/lu';

interface OTPErrorDisplayProps {
  show: boolean;
}

export function OTPErrorDisplay({ show }: OTPErrorDisplayProps) {
  if (!show) return null;

  return (
    <div className='flex items-center justify-center space-x-2 text-red-600'>
      <LuX className='h-4 w-4' />
      <span className='text-sm'>Código incorreto. Tente novamente.</span>
    </div>
  );
}
