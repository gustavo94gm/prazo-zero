import { Button } from '@/components/ui/button';
import { FcGoogle } from 'react-icons/fc';
import { LuLoader } from 'react-icons/lu';
import { useSocialLogin } from '@/features/auth/hooks';

export function GoogleLoginButton() {
  const { loginWithProvider, loading } = useSocialLogin();

  return (
    <Button
      type='button'
      variant='googleLoginButton'
      className='w-full h-11'
      onClick={() => loginWithProvider('google')}
      disabled={loading}
    >
      {loading ? (
        <LuLoader className='mr-2 animate-spin' />
      ) : (
        <FcGoogle className='mr-2' />
      )}
      Continue com o Google
    </Button>
  );
}
