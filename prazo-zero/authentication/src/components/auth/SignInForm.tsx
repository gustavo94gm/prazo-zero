import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { FcGoogle } from 'react-icons/fc';
import { toast } from 'sonner';
import { LuLoader } from 'react-icons/lu';
import EmailLoginForm from './EmailLoginForm';
import LoginMethodSelector from './LoginMethodSelector';

type SupportedProvider = 'google';

interface SignInFormProps {
  setActiveTab: (tab: 'signin' | 'signup') => void;
}

export default function SignInForm({ setActiveTab }: SignInFormProps) {
  const [loading, setLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState<'email' | 'method'>('email');
  const [userEmail, setUserEmail] = useState('');

  async function handleSocialLogin(provider: SupportedProvider) {
    setLoading(true);
    try {
      const authClient = (await import('@/lib/auth-config')).default;
      await authClient.signInWithProvider(provider);

      toast.success(`Login com ${provider} iniciado!`);

      localStorage.setItem('oauth_redirect_pending', 'true');
    } catch (error) {
      console.error('Erro no login social:', error);
      toast.error('Ocorreu um erro inesperado');
    } finally {
      setLoading(false);
    }
  }

  const handleEmailSubmitted = (email: string) => {
    setUserEmail(email);
    setCurrentStep('method');
  };

  const handleBackToEmail = () => {
    setCurrentStep('email');
    setUserEmail('');
  };

  return (
    <div className='flex flex-col space-y-6'>
      <Button
        type='button'
        variant='googleLoginButton'
        className='w-full h-11'
        onClick={() => handleSocialLogin('google')}
        disabled={loading}
      >
        {loading ? (
          <LuLoader className='mr-2 animate-spin' />
        ) : (
          <FcGoogle className='mr-2' />
        )}
        Continue com o Google
      </Button>

      <div className='relative'>
        <div className='absolute inset-0 flex items-center'>
          <Separator className='w-full' />
        </div>
        <div className='relative flex justify-center text-xs uppercase'>
          <span className='bg-white/90 px-2 text-muted-foreground'>
            Ou faça login
          </span>
        </div>
      </div>

      {currentStep === 'email' ? (
        <EmailLoginForm
          onEmailSubmitted={handleEmailSubmitted}
          setActiveTab={setActiveTab}
        />
      ) : (
        <LoginMethodSelector email={userEmail} onBack={handleBackToEmail} />
      )}
    </div>
  );
}
