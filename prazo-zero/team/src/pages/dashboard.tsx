import { useState, useEffect } from 'react';
import { useCompanies } from '@/hooks/useCompanies';
import { useMyInvites } from '@/hooks/useMyInvites';
import { useMembers } from '@/hooks/useMembers';
import { useInvites } from '@/hooks/useInvites';
import { useActiveCompany } from '@/hooks/useActiveCompany';
import { CompanyList } from '@/components/company/company-list';
import { MemberList } from '@/components/members/member-list';
import { InviteList } from '@/components/invites/invite-list';
import { MyInvitesList } from '@/components/invites/my-invites-list';
import { CompanyCreateModal } from '@/components/company/company-create-modal';
import { CompanyEditModal } from '@/components/company/company-edit-modal';
import { CompanyDeleteModal } from '@/components/company/company-delete-modal';
import { InviteCreateModal } from '@/components/invites/invite-create-modal';
import { InviteRevokeModal } from '@/components/invites/invite-revoke-modal';
import { MemberRemoveModal } from '@/components/members/member-remove-modal';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Button,
} from '@prazo-zero/design-system';
import { Plus } from 'lucide-react';
import type { Company } from '@/types/company';
import type { Member } from '@/types/member';
import type { Invite } from '@/types/invite';
import AwiseIntegrationContent from '@/components/company/awise-integration-content';
import ExpiryNotificationSettings from '@/components/company/expiry-notification-settings';
import { useCurrentUserId } from '@/hooks/useCurrentUserId';

export default function Dashboard() {
  const {
    companies,
    loading: companiesLoading,
    refresh: refreshCompanies,
    createCompany,
    deleteCompany,
    updateCompany,
  } = useCompanies();
  const { activeCompanyId, setActiveCompanyId } = useActiveCompany();
  const [selectedCompanyId, setSelectedCompanyId] = useState<string>('');
  const currentUserId = useCurrentUserId();

  useEffect(() => {
    if (companies && companies.length > 0) {
      if (activeCompanyId) {
        const companyExists = companies.some((c) => c.id === activeCompanyId);
        if (companyExists) {
          setSelectedCompanyId(activeCompanyId);
          return;
        }
        setActiveCompanyId(null);
      }

      const firstCompany = companies[0];
      setSelectedCompanyId(firstCompany.id);
      setActiveCompanyId(firstCompany.id);
    } else {
      setSelectedCompanyId('');
      setActiveCompanyId(null);
    }
  }, [activeCompanyId, companies, setActiveCompanyId]);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingCompany, setEditingCompany] = useState<Company | null>(null);
  const [deletingCompany, setDeletingCompany] = useState<Company | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [removingMember, setRemovingMember] = useState<Member | null>(null);
  const [isRemoveMemberModalOpen, setIsRemoveMemberModalOpen] = useState(false);
  const [revokingInvite, setRevokingInvite] = useState<Invite | null>(null);
  const [isRevokeInviteModalOpen, setIsRevokeInviteModalOpen] = useState(false);

  const companyId =
    selectedCompanyId ||
    (companies && companies.length > 0 ? companies[0].id : '');

  const {
    members,
    loading: membersLoading,
    refresh: refreshMembers,
    updateMember,
    removeMember,
  } = useMembers(companyId);
  const {
    invites,
    loading: invitesLoading,
    createInvite,
    revokeInvite,
  } = useInvites(companyId);
  const {
    invites: myInvites,
    loading: myInvitesLoading,
    acceptInvite: acceptMyInvite,
    declineInvite: declineMyInvite,
  } = useMyInvites();

  useEffect(() => {
    const handleInviteAccepted = (e: Event) => {
      const detail = (e as CustomEvent).detail as { companyId?: string };
      refreshCompanies();
      if (detail?.companyId && !selectedCompanyId) {
        setSelectedCompanyId(detail.companyId);
        setActiveCompanyId(detail.companyId);
      }
      if (detail?.companyId && detail.companyId === selectedCompanyId) {
        refreshMembers();
      }
    };
    window.addEventListener('company-invite-accepted', handleInviteAccepted);
    return () => window.removeEventListener('company-invite-accepted', handleInviteAccepted);
  }, [refreshCompanies, refreshMembers, selectedCompanyId, setActiveCompanyId]);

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
      if (selectedCompanyId === deletingCompany.id) {
        setSelectedCompanyId('');
        setActiveCompanyId(null);
      }
    } catch (error) {
      console.error('Error deleting company:', error);
      throw error;
    }
  };

  const handleSelectCompany = (id: string) => {
    setSelectedCompanyId(id);
    setActiveCompanyId(id);
  };

  const handleOpenCreateModal = () => {
    setIsCreateModalOpen(true);
  };

  const handleCreateCompany = async (name: string) => {
    try {
      await createCompany(name);
    } catch (error) {
      console.error('Failed to create company:', error);
      throw error;
    }
  };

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

  const selectedCompany =
    (companies || []).find((c) => c.id === companyId) || null;

  const isOwner =
    selectedCompany && currentUserId
      ? selectedCompany.owner_id === currentUserId
      : false;

  if (companiesLoading) {
    return (
      <div className='flex items-center justify-center min-h-[400px]'>
        <p className='text-lg text-muted-foreground'>Carregando painel...</p>
      </div>
    );
  }

  return (
    <div className='space-y-6'>
      <div>
        <h1 className='text-3xl font-bold'>Painel de Controle</h1>
        <p className='text-muted-foreground'>
          Gerencie sua empresa, membros e convites
        </p>
      </div>

      {!myInvitesLoading && myInvites.length > 0 && (
        <div className='space-y-6'>
          <MyInvitesList
            invites={myInvites}
            loading={myInvitesLoading}
            onAccept={(invite) => acceptMyInvite(invite.id)}
            onDecline={(invite) => declineMyInvite(invite.id)}
          />
        </div>
      )}

      <div className='grid gap-6 md:grid-cols-2 mt-6'>
        <div className='md:col-span-2 space-y-4'>
          <div className='flex items-center justify-between'>
            <h2 className='text-2xl font-semibold'>Suas Empresas</h2>
            <Button onClick={handleOpenCreateModal} size='sm'>
              <Plus className='w-4 h-4 mr-2' />
              Nova Empresa
            </Button>
          </div>
          <CompanyList
            companies={companies || []}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onSelect={handleSelectCompany}
            selectedId={selectedCompanyId}
            defaultId={companyId}
          />
        </div>

        {companyId && (
          <>
            <div className='space-y-4'>
              <h2 className='text-2xl font-semibold'>Membros</h2>
              {membersLoading ? (
                <Card>
                  <CardContent className='py-8 text-center text-muted-foreground'>
                    Carregando membros...
                  </CardContent>
                </Card>
              ) : (
                <MemberList
                  members={members || []}
                  onUpdate={handleUpdateMember}
                  onRemove={handleRemoveMember}
                  canManageMembers={!!isOwner}
                />
              )}
            </div>

            <div className='space-y-4'>
              <h2 className='text-2xl font-semibold'>Convites Pendentes</h2>
              {invitesLoading ? (
                <Card>
                  <CardContent className='py-8 text-center text-muted-foreground'>
                    Carregando convites...
                  </CardContent>
                </Card>
              ) : (
                <InviteList
                  invites={invites || []}
                  onRevoke={handleRevokeInvite}
                  onCreateInvite={handleOpenInviteModal}
                  canManageInvites={!!isOwner}
                />
              )}
            </div>

            <div className='md:col-span-2 space-y-4'>
              <h2 className='text-2xl font-semibold'>Integração com ERP's</h2>
              <h3 className='text-lg font-medium'>
                Gerencie a integração do seu negócio com sistemas ERP. Confira a
                lista completa de ERPs suportados na nossa{' '}
                <a
                  href='https://prazozero.com.br/integracoes'
                  target='_blank'
                  rel='noopener noreferrer'
                  className='underline hover:text-primary'
                >
                  documentação.
                </a>
              </h3>
              <Card>
                <CardContent className='py-6 space-y-3'>
                  <AwiseIntegrationContent
                    company={selectedCompany}
                    onUpdate={async (id, updates) => {
                      await updateCompany(id, updates as any);
                    }}
                    canManageIntegration={!!isOwner}
                  />
                </CardContent>
              </Card>
            </div>

            <div className='md:col-span-2 space-y-4'>
              <h2 className='text-2xl font-semibold'>
                Configurações de Notificações e Avisos
              </h2>
              <ExpiryNotificationSettings
                company={selectedCompany}
                onUpdate={async (id, updates) => {
                  await updateCompany(id, updates);
                }}
                canManageSettings={!!isOwner}
              />
            </div>
          </>
        )}
      </div>

      {!companyId && companies && companies.length === 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Bem-vindo!</CardTitle>
          </CardHeader>
          <CardContent className='space-y-4'>
            <p className='text-muted-foreground'>
              Você ainda não possui empresas cadastradas. Crie sua primeira
              empresa para começar a gerenciar membros e convites.
            </p>
          </CardContent>
        </Card>
      )}

      <CompanyCreateModal
        open={isCreateModalOpen}
        onOpenChange={setIsCreateModalOpen}
        onCreate={handleCreateCompany}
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
