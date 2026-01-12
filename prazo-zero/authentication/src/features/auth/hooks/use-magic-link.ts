import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { sendMagicLink } from '@/features/auth/api';

export function useMagicLink() {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const sendLink = async (email: string) => {
    setLoading(true);
    try {
      await sendMagicLink(email);
      toast.success('Magic link enviado para seu email!');
      navigate(`/verify-magic-link?email=${encodeURIComponent(email)}`);
    } catch (error) {
      console.error('Erro ao enviar magic link:', error);
      toast.error('Erro ao enviar magic link');
    } finally {
      setLoading(false);
    }
  };

  return { sendLink, loading };
}
