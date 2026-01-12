import { useState, useCallback, useEffect } from 'react';
import api from '@/lib/api-client';
import type { Company } from '@/types/company';
import { toast } from 'sonner';

export function useCompanies(companyId?: string) {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [company, setCompany] = useState<Company | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCompanies = useCallback(async () => {
    setLoading(true);
    try {
      const response = await api.get('/companies/me');
      const companiesData = Array.isArray(response.data)
        ? response.data
        : response.data.data || [];
      setCompanies(companiesData);
    } catch (err) {
      console.error(err);
      const errorMessage = 'Falha ao buscar empresas';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchCompany = useCallback(async () => {
    if (!companyId) return;
    setLoading(true);
    try {
      const response = await api.get(`/companies/${companyId}`);
      setCompany(response.data);
    } catch (err) {
      console.error(err);
      const errorMessage = 'Falha ao buscar empresa';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [companyId]);

  useEffect(() => {
    if (companyId) {
      fetchCompany();
    } else {
      fetchCompanies();
    }
  }, [companyId, fetchCompany, fetchCompanies]);

  const createCompany = async (name: string) => {
    try {
      const response = await api.post('/companies', { name });
      setCompanies((prev) => [...prev, response.data]);
      toast.success('Empresa criada com sucesso');
    } catch (err) {
      console.error(err);
      const errorMessage = 'Falha ao criar empresa';
      setError(errorMessage);
      toast.error(errorMessage);
      throw err;
    }
  };

  const updateCompany = async (
    id: string,
    updates: {
      name?: string;
      settings?: unknown;
      awise_api_token?: string | null;
      awise_branch?: string | null;
      awise_company?: string | null;
      awise_disconnect?: boolean;
    }
  ) => {
    try {
      const response = await api.put(`/companies/${id}`, updates);
      setCompanies((prev) =>
        prev.map((c) => (c.id === id ? response.data : c))
      );
      if (company?.id === id) {
        setCompany(response.data);
      }
      toast.success('Empresa atualizada com sucesso');
    } catch (err) {
      console.error(err);
      const errorMessage = 'Falha ao atualizar empresa';
      setError(errorMessage);
      toast.error(errorMessage);
      throw err;
    }
  };

  const deleteCompany = async (id: string) => {
    try {
      await api.delete(`/companies/${id}`);
      setCompanies((prev) => prev.filter((c) => c.id !== id));
      toast.success('Empresa deletada com sucesso');
    } catch (err) {
      console.error(err);
      const errorMessage = 'Falha ao deletar empresa';
      setError(errorMessage);
      toast.error(errorMessage);
      throw err;
    }
  };

  return {
    companies,
    company,
    loading,
    error,
    refresh: fetchCompanies,
    createCompany,
    updateCompany,
    deleteCompany,
  };
}
