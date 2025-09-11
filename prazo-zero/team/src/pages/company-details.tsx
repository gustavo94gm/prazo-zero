import { useMembers } from '@/hooks/useMembers';
import { useInvites } from '@/hooks/useInvites';
import { MemberList } from '@/components/members/member-list';
import { MemberInvite } from '@/components/members/member-invite';
import { InviteList } from '@/components/invites/invite-list';
import { InviteForm } from '@/components/invites/invite-form';

interface CompanyDetailsProps {
  companyId: string;
  companyName: string;
}

export default function CompanyDetails({
  companyId,
  companyName,
}: CompanyDetailsProps) {
  const { members, loading: membersLoading, addMember } = useMembers(companyId);
  const {
    invites,
    loading: invitesLoading,
    createInvite,
  } = useInvites(companyId);

  const handleInviteMember = async (email: string) => {
    try {
      await addMember({
        company_id: companyId,
        user_id: '',
        email,
        display_name: email,
        status: 'pending',
        invited_by: 'current-user-id',
        invited_at: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Failed to invite member:', error);
    }
  };

  const handleCreateInvite = async (email: string) => {
    try {
      await createInvite({
        email,
        invited_by: 'current-user-id',
      });
    } catch (error) {
      console.error('Failed to create invite:', error);
    }
  };

  if (membersLoading || invitesLoading) {
    return <div>Carregando detalhes da empresa...</div>;
  }

  return (
    <div className='space-y-6'>
      <div>
        <h1 className='text-3xl font-bold'>{companyName}</h1>
        <p className='text-muted-foreground'>
          Gerencie os membros e convites desta empresa
        </p>
      </div>

      <div className='grid gap-6 md:grid-cols-2'>
        <div className='space-y-4'>
          <h2 className='text-2xl font-semibold'>Convidar Membro</h2>
          <MemberInvite onInvite={handleInviteMember} />
        </div>

        <div className='space-y-4'>
          <h2 className='text-2xl font-semibold'>Criar Convite</h2>
          <InviteForm onCreateInvite={handleCreateInvite} />
        </div>

        <div className='space-y-4'>
          <h2 className='text-2xl font-semibold'>Membros</h2>
          <MemberList members={members} />
        </div>

        <div className='space-y-4'>
          <h2 className='text-2xl font-semibold'>Convites Pendentes</h2>
          <InviteList invites={invites} />
        </div>
      </div>
    </div>
  );
}
