import type { Member } from '@/types/member';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from '@prazo-zero/design-system';
import { Button } from '@prazo-zero/design-system';
import { Ellipsis, Trash2 } from 'lucide-react';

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
                <div className='flex items-center space-x-2'>
                  <div className='flex'>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant='ghost' size='icon-sm' aria-label='Ações'>
                          <Ellipsis className='size-4' />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent side='bottom' align='end' sideOffset={4}>
                        <DropdownMenuItem
                          onClick={() => handleStatusToggle(member)}
                          disabled={!canManageMembers || !onUpdate}
                        >
                          {member.status === 'active' ? 'Desativar' : 'Ativar'}
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => onRemove && onRemove(member)}
                          disabled={!canManageMembers || !onRemove}
                          variant='destructive'
                        >
                          <Trash2 className='size-4' />
                          Remover
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
