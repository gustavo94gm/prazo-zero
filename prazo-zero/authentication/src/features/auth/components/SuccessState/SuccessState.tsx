import { LuCheck } from 'react-icons/lu';
import * as Typography from '@/components/Typography';

interface SuccessStateProps {
  title?: string;
  description?: string;
}

export function SuccessState({
  title = 'Login realizado com sucesso!',
  description = 'Você será redirecionado em alguns segundos...',
}: SuccessStateProps) {
  return (
    <div className='text-center space-y-6'>
      <div className='flex justify-center'>
        <div className='h-16 w-16 bg-green-100 rounded-full flex items-center justify-center'>
          <LuCheck className='h-8 w-8 text-green-500' />
        </div>
      </div>
      <Typography.H2 className='text-2xl font-bold text-gray-900'>
        {title}
      </Typography.H2>
      <Typography.P className='text-gray-600'>{description}</Typography.P>
    </div>
  );
}
