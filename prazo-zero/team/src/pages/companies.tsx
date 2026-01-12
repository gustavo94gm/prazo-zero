import { useState } from 'react';
import { useCompanies } from '@/hooks/useCompanies';
import { CompanyList } from '@/components/company/company-list';
import { CompanyForm } from '@/components/company/company-form';
import { CompanyEditModal } from '@/components/company/company-edit-modal';
import { CompanyDeleteModal } from '@/components/company/company-delete-modal';
import type { Company } from '@/types/company';

export default function CompaniesPage() {
  const {
    companies,
    loading,
    error,
    createCompany,
    updateCompany,
    deleteCompany,
  } = useCompanies();
  const [editingCompany, setEditingCompany] = useState<Company | null>(null);
  const [deletingCompany, setDeletingCompany] = useState<Company | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const handleCreate = async (name: string) => {
    try {
      await createCompany(name);
    } catch (error) {
      console.error('Error creating company:', error);
    }
  };

  const handleEdit = (company: Company) => {
    setEditingCompany(company);
    setIsEditModalOpen(true);
  };

  const handleSaveEdit = async (name: string, settings?: unknown) => {
    if (!editingCompany) return;
    try {
      await updateCompany(editingCompany.id, { name, settings });
    } catch (error) {
      console.error('Error updating company:', error);
      throw error;
    }
  };

  const handleDelete = (company: Company) => {
    setDeletingCompany(company);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!deletingCompany) return;
    try {
      await deleteCompany(deletingCompany.id);
    } catch (error) {
      console.error('Error deleting company:', error);
      throw error;
    }
  };

  if (loading) {
    return (
      <div className='flex items-center justify-center min-h-screen'>
        <p className='text-lg text-muted-foreground'>Carregando empresa...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className='flex items-center justify-center min-h-screen'>
        <div className='text-center'>
          <p className='text-lg text-red-500'>Erro: {error}</p>
          <button
            onClick={() => window.location.reload()}
            className='mt-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600'
          >
            Tentar Novamente
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className='container mx-auto py-8 px-4'>
      <div className='mb-8'>
        <h1 className='text-3xl font-bold mb-2'>Gerenciamento de Empresa</h1>
        <p className='text-muted-foreground'>Crie e gerencie sua empresa</p>
      </div>

      <CompanyForm onSubmit={handleCreate} />

      <CompanyList
        companies={companies}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      <CompanyEditModal
        company={editingCompany}
        open={isEditModalOpen}
        onOpenChange={setIsEditModalOpen}
        onSave={handleSaveEdit}
      />

      <CompanyDeleteModal
        company={deletingCompany}
        open={isDeleteModalOpen}
        onOpenChange={setIsDeleteModalOpen}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
