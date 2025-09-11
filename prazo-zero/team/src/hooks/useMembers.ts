import { useState, useEffect } from 'react';
import api from '@/lib/api-client';
import type { Member } from '@/types/member';
import { toast } from 'sonner';

export function useMembers(companyId: string) {
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!companyId) return;

    const fetchMembers = async () => {
      try {
        const response = await api.get(`/companies/${companyId}/members`);
        setMembers(response.data.data);
      } catch (err) {
        console.error(err);
        const errorMessage = 'Failed to fetch members';
        setError(errorMessage);
        toast.error(errorMessage);
      } finally {
        setLoading(false);
      }
    };

    fetchMembers();
  }, [companyId]);

  const addMember = async (
    newMember: Omit<Member, 'id' | 'created_at' | 'updated_at' | 'joined_at'>
  ) => {
    try {
      const response = await api.post(
        `/companies/${companyId}/members`,
        newMember
      );
      setMembers((prevMembers) => [...prevMembers, response.data]);
      toast.success('Member added successfully');
    } catch (err) {
      console.error(err);
      const errorMessage = 'Failed to add member';
      setError(errorMessage);
      toast.error(errorMessage);
      throw err;
    }
  };

  const updateMember = async (
    memberId: string,
    updates: { display_name?: string; status?: string }
  ) => {
    try {
      const response = await api.put(
        `/companies/${companyId}/members/${memberId}`,
        updates
      );
      setMembers((prev) =>
        prev.map((m) => (m.id === memberId ? response.data : m))
      );
      toast.success('Member updated successfully');
    } catch (err) {
      console.error(err);
      const errorMessage = 'Failed to update member';
      setError(errorMessage);
      toast.error(errorMessage);
      throw err;
    }
  };

  const removeMember = async (memberId: string) => {
    try {
      await api.delete(`/companies/${companyId}/members/${memberId}`);
      setMembers((prev) => prev.filter((m) => m.id !== memberId));
      toast.success('Member removed successfully');
    } catch (err) {
      console.error(err);
      const errorMessage = 'Failed to remove member';
      setError(errorMessage);
      toast.error(errorMessage);
      throw err;
    }
  };

  return { members, loading, error, addMember, updateMember, removeMember };
}
