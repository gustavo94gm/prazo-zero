import { LuX } from 'react-icons/lu';
import * as Typography from '@/components/Typography';
import type { ReactNode } from 'react';

interface ErrorStateProps {
  title: string;
  description: string;
  children?: ReactNode;
}

export function ErrorState({ title, description, children }: ErrorStateProps) {
  return (
    <div className='text-center space-y-6'>
      <div className='flex justify-center'>
        <div className='h-16 w-16 bg-red-100 rounded-full flex items-center justify-center'>
          <LuX className='h-8 w-8 text-red-500' />
        </div>
      </div>
      <Typography.H2 className='text-2xl font-bold text-gray-900'>
        {title}
      </Typography.H2>
      <Typography.P className='text-gray-600'>{description}</Typography.P>
      {children && <div className='space-y-3'>{children}</div>}
    </div>
  );
}
