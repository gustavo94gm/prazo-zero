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
          const response = await api.get(`/companies/${companyId}/invites`);
          setInvites(response.data.data);
        } catch (err) {
          console.error(err);
          const errorMessage = 'Failed to fetch invites';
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
          const errorMessage = 'Failed to fetch invite';
          setError(errorMessage);
          toast.error(errorMessage);
        } finally {
          setLoading(false);
        }
      }
    };

    fetchInvites();
  }, [companyId, inviteToken]);

  const createInvite = async (newInvite: {
    email: string;
    invited_by: string;
  }) => {
    if (!companyId) return;
    try {
      const response = await api.post(
        `/companies/${companyId}/invites`,
        newInvite
      );
      setInvites((prevInvites) => [...prevInvites, response.data]);
      toast.success('Invite created successfully');
    } catch (err) {
      console.error(err);
      const errorMessage = 'Failed to create invite';
      setError(errorMessage);
      toast.error(errorMessage);
      throw err;
    }
  };

  const acceptInvite = async (token: string) => {
    try {
      await api.post(`/invites/${token}/accept`);
      toast.success('Invite accepted successfully');
    } catch (err) {
      console.error(err);
      const errorMessage = 'Failed to accept invite';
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
      toast.success('Invite revoked successfully');
    } catch (err) {
      console.error(err);
      const errorMessage = 'Failed to revoke invite';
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
