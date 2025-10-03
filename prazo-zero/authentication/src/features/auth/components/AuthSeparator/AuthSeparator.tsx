import { Separator } from '@/components/ui/separator';

interface AuthSeparatorProps {
  text?: string;
}

export function AuthSeparator({ text = 'Ou faça login' }: AuthSeparatorProps) {
  return (
    <div className='relative'>
      <div className='absolute inset-0 flex items-center'>
        <Separator className='w-full' />
      </div>
      <div className='relative flex justify-center text-xs uppercase'>
        <span className='bg-white/90 px-2 text-muted-foreground'>{text}</span>
      </div>
    </div>
  );
}
