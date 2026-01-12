import { useState } from 'react';
import { toast } from 'sonner';
import {
  signInWithProvider,
  type SupportedProvider,
} from '@/features/auth/api';
import { OAUTH_STORAGE_KEY } from '@/core/config/constants';

export function useSocialLogin() {
  const [loading, setLoading] = useState(false);

  const loginWithProvider = async (provider: SupportedProvider) => {
    setLoading(true);
    try {
      await signInWithProvider(provider);
      toast.success(`Login com ${provider} iniciado!`);
      localStorage.setItem(OAUTH_STORAGE_KEY, 'true');
    } catch (error) {
      console.error('Erro no login social:', error);
      toast.error('Ocorreu um erro inesperado');
    } finally {
      setLoading(false);
    }
  };

  return { loginWithProvider, loading };
}
