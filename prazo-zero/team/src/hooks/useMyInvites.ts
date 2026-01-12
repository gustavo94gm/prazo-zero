import { useState, useEffect, useCallback } from 'react';
import api from '@/lib/api-client';
import type { Invite } from '@/types/invite';
import { toast } from 'sonner';

export function useMyInvites() {
  const [invites, setInvites] = useState<Invite[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchInvites = useCallback(async () => {
    try {
      setLoading(true);
      const response = await api.get('/invites/mine', {
        params: { status: 'pending' },
      });
      const data = response.data.data || [];
      setInvites(
        data.map((i: any) => ({
          ...i,
          invited_at: i.created_at,
        }))
      );
    } catch (err) {
      console.error(err);
      const msg = 'Falha ao carregar seus convites';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchInvites();
  }, [fetchInvites]);

  const acceptInvite = async (inviteId: string) => {
    try {
      const accepted = invites.find((i) => i.id === inviteId);
      await api.post(`/invites/id/${inviteId}/accept`);
      setInvites((prev) => prev.filter((i) => i.id !== inviteId));
      toast.success('Convite aceito');
      if (accepted) {
        window.dispatchEvent(
          new CustomEvent('company-invite-accepted', {
            detail: { companyId: accepted.company_id },
          })
        );
      }
    } catch (err) {
      console.error('Failed to accept invite:', inviteId, err);
      const msg = 'Falha ao aceitar convite';
      setError(msg);
      toast.error(msg);
    }
  };

  const declineInvite = async (inviteId: string) => {
    try {
      await api.post(`/invites/id/${inviteId}/decline`);
      setInvites((prev) => prev.filter((i) => i.id !== inviteId));
      toast.success('Convite recusado');
    } catch (err) {
      console.error('Failed to decline invite:', inviteId, err);
      const msg = 'Falha ao recusar convite';
      setError(msg);
      toast.error(msg);
    }
  };

  return {
    invites,
    loading,
    error,
    refresh: fetchInvites,
    acceptInvite,
    declineInvite,
  };
}
