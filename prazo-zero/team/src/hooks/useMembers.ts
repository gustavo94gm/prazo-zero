import { useState, useEffect, useCallback } from 'react';
import api from '@/lib/api-client';
import type { Member } from '@/types/member';
import { toast } from 'sonner';

export function useMembers(companyId: string) {
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchMembers = useCallback(async () => {
    if (!companyId) return;
    try {
      const response = await api.get(`/companies/${companyId}/members`);
      setMembers(response.data.data);
    } catch (err) {
      console.error(err);
      const errorMessage = 'Falha ao buscar membros';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [companyId]);

  useEffect(() => {
    fetchMembers();
  }, [fetchMembers]);

  const addMember = async (data: {
    user_id: string;
    email: string;
    display_name: string;
  }) => {
    try {
      const response = await api.post(`/companies/${companyId}/members`, data);
      setMembers((prevMembers) => [...prevMembers, response.data]);
      toast.success('Membro adicionado com sucesso');
    } catch (err) {
      console.error(err);
      const errorMessage = 'Falha ao adicionar membro';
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
      toast.success('Informações do membro atualizadas com sucesso');
    } catch (err) {
      console.error(err);
      const errorMessage = 'Falha ao atualizar as informações do membro';
      setError(errorMessage);
      toast.error(errorMessage);
      throw err;
    }
  };

  const removeMember = async (memberId: string) => {
    try {
      await api.delete(`/companies/${companyId}/members/${memberId}`);
      setMembers((prev) => prev.filter((m) => m.id !== memberId));
      toast.success('Membro removido com sucesso');
    } catch (err) {
      console.error(err);
      const errorMessage = 'Falha ao remover membro';
      setError(errorMessage);
      toast.error(errorMessage);
      throw err;
    }
  };

  return { members, loading, error, refresh: fetchMembers, addMember, updateMember, removeMember };
}
