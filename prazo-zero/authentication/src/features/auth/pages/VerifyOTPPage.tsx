import { useSearchParams, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { LuShield, LuLoader, LuArrowLeft } from 'react-icons/lu';
import * as Typography from '@/components/Typography';
import { toast } from 'sonner';
import { Card, CardContent } from '@/components/ui/card';
import {
  SuccessState,
  OTPInput,
  OTPErrorDisplay,
  ResendButton,
} from '@/features/auth/components';
import { verifyOTP, sendOTP } from '@/features/auth/api';
import { handleSuccessfulLogin, validateOTP } from '@/features/auth/utils';
import { useCountdown } from '@/features/auth/hooks';
import { OTP_LENGTH, OTP_RESEND_COUNTDOWN } from '@/core/config/constants';

export function VerifyOTPPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [otp, setOTP] = useState<string[]>(new Array(OTP_LENGTH).fill(''));
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [status, setStatus] = useState<'input' | 'success' | 'error'>('input');
  const { countdown, resetCountdown } = useCountdown(0);

  const email = searchParams.get('email') || '';

  const handleVerifyOTP = async () => {
    if (!validateOTP(otp)) {
      toast.error('Digite todos os 6 dígitos do código');
      return;
    }

    const otpCode = otp.join('');
    setLoading(true);
    try {
      await verifyOTP(email, otpCode);

      setStatus('success');
      toast.success('Login realizado com sucesso!');

      await handleSuccessfulLogin();
    } catch (error) {
      console.error('Erro ao verificar OTP:', error);
      setStatus('error');
      toast.error('Erro ao verificar o código');
      setOTP(new Array(OTP_LENGTH).fill(''));
    } finally {
      setLoading(false);
    }
  };

  const resendOTPHandler = async () => {
    if (!email) {
      toast.error('Email não encontrado');
      return;
    }

    setResendLoading(true);
    try {
      await sendOTP(email);

      toast.success('Novo código OTP enviado!');
      resetCountdown(OTP_RESEND_COUNTDOWN);
      setOTP(new Array(OTP_LENGTH).fill(''));
      setStatus('input');
    } catch (error) {
      console.error('Erro ao reenviar OTP:', error);
      toast.error('Erro ao reenviar código');
    } finally {
      setResendLoading(false);
    }
  };

  const goBack = () => {
    navigate('/sign-in');
  };

  const renderContent = () => {
    if (status === 'success') {
      return <SuccessState />;
    }

    return (
      <div className='text-center space-y-6'>
        <div className='flex justify-center'>
          <LuShield className='h-16 w-16 text-[#007a55]' />
        </div>

        <div className='space-y-2'>
          <Typography.H2 className='text-2xl font-bold text-gray-900'>
            Digite o código de verificação
          </Typography.H2>
          <Typography.P className='text-gray-600'>
            Enviamos um código de 6 dígitos para{' '}
            <span className='font-medium'>{email}</span>
          </Typography.P>
        </div>

        <div className='space-y-6'>
          <OTPInput otp={otp} setOTP={setOTP} disabled={loading} />

          <OTPErrorDisplay show={status === 'error'} />

          <Button
            onClick={handleVerifyOTP}
            variant='entrarButton'
            className='w-full'
            disabled={loading || !validateOTP(otp)}
          >
            {loading ? (
              <>
                <LuLoader className='animate-spin mr-2' />
                Verificando...
              </>
            ) : (
              'Verificar código'
            )}
          </Button>

          <ResendButton
            countdown={countdown}
            onResend={resendOTPHandler}
            loading={resendLoading}
          />

          <Button
            onClick={goBack}
            variant='ghost'
            className='w-full'
            disabled={loading}
          >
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
