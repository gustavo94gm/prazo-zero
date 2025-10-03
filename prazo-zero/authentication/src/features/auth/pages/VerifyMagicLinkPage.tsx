import { useSearchParams, useNavigate } from 'react-router-dom';
import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { LuMail, LuLoader, LuArrowLeft } from 'react-icons/lu';
import * as Typography from '@/components/Typography';
import { toast } from 'sonner';
import { Card, CardContent } from '@/components/ui/card';
import { SuccessState, ErrorState } from '@/features/auth/components';
import { verifyMagicLink, sendMagicLink } from '@/features/auth/api';
import { handleSuccessfulLogin } from '@/features/auth/utils';

export function VerifyMagicLinkPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<'waiting' | 'success' | 'error'>(
    'waiting'
  );
  const email = searchParams.get('email') || '';

  const handleVerifyMagicLink = useCallback(async (token: string) => {
    setLoading(true);
    try {
      await verifyMagicLink(token);

      setStatus('success');
      toast.success('Login realizado com sucesso!');

      await handleSuccessfulLogin();
    } catch (error) {
      console.error('Erro ao verificar magic link:', error);
      setStatus('error');
      toast.error('Erro ao verificar o link');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const token = searchParams.get('token');
    if (token) {
      handleVerifyMagicLink(token);
    }
  }, [searchParams, handleVerifyMagicLink]);

  const resendMagicLink = async () => {
    if (!email) {
      toast.error('Email não encontrado');
      return;
    }

    setLoading(true);
    try {
      await sendMagicLink(email);
      toast.success('Novo magic link enviado para seu email!');
    } catch (error) {
      console.error('Erro ao reenviar magic link:', error);
      toast.error('Erro ao reenviar magic link');
    } finally {
      setLoading(false);
    }
  };

  const goBack = () => {
    navigate('/sign-in');
  };

  const renderContent = () => {
    if (status === 'success') {
      return <SuccessState />;
    }

    if (status === 'error') {
      return (
        <ErrorState
          title='Link inválido ou expirado'
          description='O link que você clicou pode ter expirado ou já foi usado.'
        >
          <Button
            onClick={resendMagicLink}
            variant='entrarButton'
            className='w-full'
            disabled={loading || !email}
          >
            {loading ? (
              <>
                <LuLoader className='animate-spin mr-2' />
                Enviando...
              </>
            ) : (
              <>
                <LuMail className='mr-2' />
                Enviar novo link
              </>
            )}
          </Button>
          <Button onClick={goBack} variant='outline' className='w-full'>
            <LuArrowLeft className='mr-2' />
            Voltar ao login
          </Button>
        </ErrorState>
      );
    }

    return (
      <div className='text-center space-y-6'>
        <div className='flex justify-center'>
          <LuMail className='h-16 w-16 text-[#007a55]' />
        </div>
        <Typography.H2 className='text-2xl font-bold text-gray-900'>
          Verifique seu email
        </Typography.H2>
        <Typography.P className='text-gray-600'>
          Enviamos um link mágico para{' '}
          <span className='font-medium'>{email}</span>. Clique no link para
          fazer login automaticamente.
        </Typography.P>

        <div className='bg-blue-50 border border-blue-200 rounded-lg p-4 text-left'>
          <Typography.P className='text-sm text-blue-800'>
            <strong>Dica:</strong> Verifique também sua pasta de spam caso não
            encontre o email.
          </Typography.P>
        </div>

        <div className='space-y-3'>
          <Button
            onClick={resendMagicLink}
            variant='outline'
            className='w-full'
            disabled={loading || !email}
          >
            {loading ? (
              <>
                <LuLoader className='animate-spin mr-2' />
                Enviando...
              </>
            ) : (
              <>
                <LuMail className='mr-2' />
                Reenviar link
              </>
            )}
          </Button>
          <Button onClick={goBack} variant='ghost' className='w-full'>
            <LuArrowLeft className='mr-2' />
            Voltar ao login
          </Button>
        </div>
      </div>
    );
  };

  return (
    <div className='min-h-screen bg-[#E8ECED] flex items-center justify-center p-4'>
      <Card className='w-full max-w-md bg-white shadow-lg'>
        <CardContent className='p-8'>{renderContent()}</CardContent>
      </Card>
    </div>
  );
}
