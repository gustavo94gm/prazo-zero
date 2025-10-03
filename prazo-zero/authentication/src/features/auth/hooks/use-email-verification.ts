import { useState } from 'react';
import { toast } from 'sonner';
import { checkEmail } from '@/features/auth/api';

export function useEmailVerification() {
  const [loading, setLoading] = useState(false);

  const verifyEmail = async (email: string): Promise<boolean> => {
    setLoading(true);
    try {
      const { exists } = await checkEmail(email);
      return exists;
    } catch (error) {
      console.error('Erro ao verificar email:', error);
      toast.error('Erro ao verificar email. Tente novamente.');
      return false;
    } finally {
      setLoading(false);
    }
  };

  return { verifyEmail, loading };
}
