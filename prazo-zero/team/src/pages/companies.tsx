import { useCompanies } from '@/hooks/useCompanies';
import { CompanyList } from '@/components/company/company-list';
import { CompanyForm } from '@/components/company/company-form';

export default function CompaniesPage() {
  const { companies, loading, error, createCompany } = useCompanies();

  if (loading) {
    return <div>Loading...</div>;
  }

  if (error) {
    return <div>Error: {error}</div>;
  }

  return (
    <div>
      <h1 className='text-2xl font-bold mb-4'>Companies</h1>
      <CompanyForm onSubmit={createCompany} />
      <CompanyList companies={companies} />
    </div>
  );
}
