import { useState, useEffect } from 'react';
import api from '@/lib/api-client';
import type { Company } from '@/types/company';
import { toast } from 'sonner';

export function useCompanies(companyId?: string) {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [company, setCompany] = useState<Company | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCompanies = async () => {
      try {
        const response = await api.get('/companies');
        setCompanies(response.data.data);
      } catch (err) {
        console.error(err);
        const errorMessage = 'Failed to fetch companies';
        setError(errorMessage);
        toast.error(errorMessage);
      } finally {
        setLoading(false);
      }
    };

    const fetchCompany = async () => {
      if (!companyId) return;
      try {
        const response = await api.get(`/companies/${companyId}`);
        setCompany(response.data);
      } catch (err) {
        console.error(err);
        const errorMessage = 'Failed to fetch company';
        setError(errorMessage);
        toast.error(errorMessage);
      } finally {
        setLoading(false);
      }
    };

    if (companyId) {
      fetchCompany();
    } else {
      fetchCompanies();
    }
  }, [companyId]);

  const createCompany = async (name: string) => {
    try {
      const response = await api.post('/companies', { name });
      setCompanies((prev) => [...prev, response.data]);
      toast.success('Company created successfully');
    } catch (err) {
      console.error(err);
      const errorMessage = 'Failed to create company';
      setError(errorMessage);
      toast.error(errorMessage);
      throw err;
    }
  };

  const updateCompany = async (
    id: string,
    updates: { name?: string; settings?: unknown }
  ) => {
    try {
      const response = await api.put(`/companies/${id}`, updates);
      setCompanies((prev) =>
        prev.map((c) => (c.id === id ? response.data : c))
      );
      if (company?.id === id) {
        setCompany(response.data);
      }
      toast.success('Company updated successfully');
    } catch (err) {
      console.error(err);
      const errorMessage = 'Failed to update company';
      setError(errorMessage);
      toast.error(errorMessage);
      throw err;
    }
  };

  const deleteCompany = async (id: string) => {
    try {
      await api.delete(`/companies/${id}`);
      setCompanies((prev) => prev.filter((c) => c.id !== id));
      toast.success('Company deleted successfully');
    } catch (err) {
      console.error(err);
      const errorMessage = 'Failed to delete company';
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
    createCompany,
    updateCompany,
    deleteCompany,
  };
}
