import type { Member } from '@/types/member';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from '@prazo-zero/design-system';
import { Button } from '@prazo-zero/design-system';

interface MemberListProps {
  members: Member[];
  onUpdate?: (
    memberId: string,
    updates: { display_name?: string; status?: string }
  ) => void;
  onRemove?: (member: Member) => void;
  canManageMembers?: boolean;
}

export function MemberList({
  members,
  onUpdate,
  onRemove,
  canManageMembers = true,
}: MemberListProps) {
  const handleStatusToggle = (member: Member) => {
    if (!canManageMembers || !onUpdate) return;
    const newStatus = member.status === 'active' ? 'inactive' : 'active';
    onUpdate(member.id, { status: newStatus });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Lista de Membros</CardTitle>
        <p className='text-sm text-muted-foreground'>
          Gerencie os membros da sua empresa
        </p>
      </CardHeader>
      <CardContent>
        {members.length === 0 ? (
          <div className='py-4 text-center text-muted-foreground'>
            Nenhum membro encontrado
          </div>
        ) : (
          <ul className='space-y-4'>
            {members.map((member) => (
              <li
                key={member.id}
                className='flex items-center justify-between rounded-md border p-4'
              >
                <div>
                  <h4 className='font-medium'>
                    {member.display_name || member.email}
                  </h4>
                  <p className='text-sm text-muted-foreground'>
                    {member.email}
                  </p>
                  <p className='text-xs text-muted-foreground mt-1'>
                    Status:{' '}
                    <span
                      className={
                        member.status === 'active'
                          ? 'text-green-600'
                          : 'text-gray-500'
                      }
                    >
                      {member.status}
                    </span>
                  </p>
                </div>
                <div className='flex space-x-2'>
                  <Button
                    variant='outline'
                    size='sm'
                    onClick={() => handleStatusToggle(member)}
                    disabled={!canManageMembers || !onUpdate}
                  >
                    {member.status === 'active' ? 'Desativar' : 'Ativar'}
                  </Button>
                  <Button
                    variant='destructive'
                    size='sm'
                    onClick={() => onRemove && onRemove(member)}
                    disabled={!canManageMembers || !onRemove}
                  >
                    Remover
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
