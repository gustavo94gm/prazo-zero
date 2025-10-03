import { Button } from '@/components/ui/button';
import { LuMail, LuShield, LuArrowLeft } from 'react-icons/lu';
import * as Typography from '@/components/Typography';
import { useMagicLink, useOTP } from '@/features/auth/hooks';

interface LoginMethodSelectorProps {
  email: string;
  onBack: () => void;
}

export function LoginMethodSelector({
  email,
  onBack,
}: LoginMethodSelectorProps) {
  const { sendLink, loading: magicLinkLoading } = useMagicLink();
  const { sendCode, loading: otpLoading } = useOTP();

  const loading = magicLinkLoading || otpLoading;

  return (
    <div className='space-y-4'>
      <div className='flex items-center space-x-2 mb-4'>
        <Button variant='ghost' size='sm' onClick={onBack} disabled={loading}>
          <LuArrowLeft className='h-4 w-4' />
        </Button>
        <Typography.P className='text-sm text-muted-foreground'>
          Escolha como entrar com <span className='font-medium'>{email}</span>
        </Typography.P>
      </div>

      <div className='space-y-3'>
        <Button
          variant='outline'
          className='w-full h-11 justify-start'
          onClick={() => sendLink(email)}
          disabled={loading}
        >
          <LuMail className='mr-2' />
          Receber magic link por email
        </Button>

        <Button
          variant='outline'
          className='w-full h-11 justify-start'
          onClick={() => sendCode(email)}
          disabled={loading}
        >
          <LuShield className='mr-2' />
          Receber código por email
        </Button>
      </div>
    </div>
  );
}
