import { useCompanies } from '@/hooks/useCompanies';
import { useMembers } from '@/hooks/useMembers';
import { useInvites } from '@/hooks/useInvites';
import { CompanyList } from '@/components/company/company-list';
import { MemberList } from '@/components/members/member-list';
import { InviteList } from '@/components/invites/invite-list';

export default function Dashboard() {
  const { companies, loading: companiesLoading } = useCompanies();
  const companyId = companies && companies.length > 0 ? companies[0].id : '';

  const { members, loading: membersLoading } = useMembers(companyId);
  const { invites, loading: invitesLoading } = useInvites(companyId);

  if (companiesLoading || membersLoading || invitesLoading) {
    return <div>Carregando...</div>;
  }

  return (
    <div className='space-y-6'>
      <div>
        <h1 className='text-3xl font-bold'>Painel de Controle</h1>
        <p className='text-muted-foreground'>
          Gerencie suas empresas, membros e convites
        </p>
      </div>

      <div className='grid gap-6 md:grid-cols-2'>
        <div className='space-y-4'>
          <h2 className='text-2xl font-semibold'>Empresas</h2>
          <CompanyList companies={companies || []} />
        </div>

        <div className='space-y-4'>
          <h2 className='text-2xl font-semibold'>Membros</h2>
          <MemberList members={members || []} />
        </div>

        <div className='space-y-4'>
          <h2 className='text-2xl font-semibold'>Convites Pendentes</h2>
          <InviteList invites={invites || []} />
        </div>
      </div>
    </div>
  );
}
