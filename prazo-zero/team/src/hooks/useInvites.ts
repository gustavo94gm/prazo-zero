import { useState, useEffect } from 'react';
import api from '@/lib/api-client';
import type { Invite } from '@/types/invite';
import { toast } from 'sonner';

export function useInvites(companyId?: string, inviteToken?: string) {
  const [invites, setInvites] = useState<Invite[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchInvites = async () => {
      if (companyId) {
        try {
          const response = await api.get(`/companies/${companyId}/invites`, {
            params: { status: 'pending' },
          });
          setInvites(response.data.data);
        } catch (err) {
          console.error(err);
          const errorMessage = 'Falha ao buscar convites';
          setError(errorMessage);
          toast.error(errorMessage);
        } finally {
          setLoading(false);
        }
      } else if (inviteToken) {
        try {
          const response = await api.get(`/invites/${inviteToken}`);
          setInvites([response.data]);
        } catch (err) {
          console.error(err);
          const errorMessage = 'Falha ao buscar convite';
          setError(errorMessage);
          toast.error(errorMessage);
        } finally {
          setLoading(false);
        }
      }
    };

    fetchInvites();
  }, [companyId, inviteToken]);

  const createInvite = async (email: string) => {
    if (!companyId) return;
    try {
      const response = await api.post(`/companies/${companyId}/invites`, {
        email,
      });
      setInvites((prevInvites) => [...prevInvites, response.data]);
      toast.success('Convite criado com sucesso');
    } catch (err) {
      console.error(err);
      const errorMessage = 'Falha ao criar convite';
      setError(errorMessage);
      toast.error(errorMessage);
      throw err;
    }
  };

  const acceptInvite = async (token: string) => {
    try {
      await api.post(`/invites/${token}/accept`);
      setInvites((prev) => prev.filter((i) => i.inviteToken !== token && i.id !== token));
      toast.success('Convite aceito com sucesso');
    } catch (err) {
      console.error(err);
      const errorMessage = 'Falha ao aceitar convite';
      setError(errorMessage);
      toast.error(errorMessage);
      throw err;
    }
  };

  const revokeInvite = async (inviteId: string) => {
    if (!companyId) return;
    try {
      await api.delete(`/companies/${companyId}/invites/${inviteId}`);
      setInvites((prev) => prev.filter((i) => i.id !== inviteId));
      toast.success('Convite revogado com sucesso');
    } catch (err) {
      console.error(err);
      const errorMessage = 'Falha ao revogar convite';
      setError(errorMessage);
      toast.error(errorMessage);
      throw err;
    }
  };

  return {
    invites,
    loading,
    error,
    createInvite,
    acceptInvite,
    revokeInvite,
  };
}
