import { useState } from 'react';
import { useMembers } from '@/hooks/useMembers';
import { useInvites } from '@/hooks/useInvites';
import { useCompanies } from '@/hooks/useCompanies';
import { useCurrentUserId } from '@/hooks/useCurrentUserId';
import { MemberList } from '@/components/members/member-list';
import { InviteList } from '@/components/invites/invite-list';
import { InviteCreateModal } from '@/components/invites/invite-create-modal';
import { InviteRevokeModal } from '@/components/invites/invite-revoke-modal';
import { MemberRemoveModal } from '@/components/members/member-remove-modal';
import type { Member } from '@/types/member';
import type { Invite } from '@/types/invite';

interface CompanyDetailsProps {
  companyId: string;
  companyName: string;
}

export default function CompanyDetails({
  companyId,
  companyName,
}: CompanyDetailsProps) {
  const {
    members,
    loading: membersLoading,
    updateMember,
    removeMember,
  } = useMembers(companyId);

  const {
    invites,
    loading: invitesLoading,
    createInvite,
    revokeInvite,
  } = useInvites(companyId);

  const { company } = useCompanies(companyId);
  const currentUserId = useCurrentUserId();
  const isOwner =
    company && currentUserId ? company.owner_id === currentUserId : false;

  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [removingMember, setRemovingMember] = useState<Member | null>(null);
  const [isRemoveMemberModalOpen, setIsRemoveMemberModalOpen] = useState(false);
  const [revokingInvite, setRevokingInvite] = useState<Invite | null>(null);
  const [isRevokeInviteModalOpen, setIsRevokeInviteModalOpen] = useState(false);

  const handleOpenInviteModal = () => {
    setIsInviteModalOpen(true);
  };

  const handleCreateInvite = async (email: string) => {
    try {
      await createInvite(email);
    } catch (error) {
      console.error('Failed to create invite:', error);
      throw error;
    }
  };

  const handleRevokeInvite = (invite: Invite) => {
    setRevokingInvite(invite);
    setIsRevokeInviteModalOpen(true);
  };

  const handleConfirmRevokeInvite = async () => {
    if (!revokingInvite) return;
    try {
      await revokeInvite(revokingInvite.id);
    } catch (error) {
      console.error('Failed to revoke invite:', error);
      throw error;
    }
  };

  const handleUpdateMember = async (
    memberId: string,
    updates: { display_name?: string; status?: string }
  ) => {
    try {
      await updateMember(memberId, updates);
    } catch (error) {
      console.error('Failed to update member:', error);
    }
  };

  const handleRemoveMember = (member: Member) => {
    setRemovingMember(member);
    setIsRemoveMemberModalOpen(true);
  };

  const handleConfirmRemoveMember = async () => {
    if (!removingMember) return;
    try {
      await removeMember(removingMember.id);
    } catch (error) {
      console.error('Failed to remove member:', error);
      throw error;
    }
  };

  if (membersLoading || invitesLoading) {
    return (
      <div className='flex items-center justify-center min-h-screen'>
        <p className='text-lg text-muted-foreground'>
          Carregando detalhes da empresa...
        </p>
      </div>
    );
  }

  return (
    <div className='container mx-auto py-8 px-4 space-y-6'>
      <div>
        <h1 className='text-3xl font-bold'>{companyName}</h1>
        <p className='text-muted-foreground'>
          Gerencie os membros e convites desta empresa
        </p>
      </div>

      <div className='grid gap-6 md:grid-cols-2'>
        <div className='space-y-4'>
          <h2 className='text-2xl font-semibold'>Convites Pendentes</h2>
          <InviteList
            invites={invites}
            onRevoke={handleRevokeInvite}
            onCreateInvite={handleOpenInviteModal}
            canManageInvites={!!isOwner}
          />
        </div>

        <div className='md:col-span-2 space-y-4'>
          <h2 className='text-2xl font-semibold'>Membros da Empresa</h2>
          <MemberList
            members={members}
            onUpdate={handleUpdateMember}
            onRemove={handleRemoveMember}
            canManageMembers={!!isOwner}
          />
        </div>
      </div>

      <InviteCreateModal
        open={isInviteModalOpen}
        onOpenChange={setIsInviteModalOpen}
        onSend={handleCreateInvite}
      />

      <MemberRemoveModal
        member={removingMember}
        open={isRemoveMemberModalOpen}
        onOpenChange={setIsRemoveMemberModalOpen}
        onConfirm={handleConfirmRemoveMember}
      />

      <InviteRevokeModal
        invite={revokingInvite}
        open={isRevokeInviteModalOpen}
        onOpenChange={setIsRevokeInviteModalOpen}
        onConfirm={handleConfirmRevokeInvite}
      />
    </div>
  );
}
