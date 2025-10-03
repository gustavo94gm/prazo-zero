import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { sendOTP } from '@/features/auth/api';

export function useOTP() {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const sendCode = async (email: string) => {
    setLoading(true);
    try {
      await sendOTP(email);
      toast.success('Código OTP enviado para seu email!');
      navigate(`/verify-otp?email=${encodeURIComponent(email)}`);
    } catch (error) {
      console.error('Erro ao enviar OTP:', error);
      toast.error('Erro ao enviar OTP');
    } finally {
      setLoading(false);
    }
  };

  return { sendCode, loading };
}
