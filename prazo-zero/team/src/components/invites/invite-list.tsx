import type { Invite } from '@/types/invite';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from '@prazo-zero/design-system';
import { Button } from '@prazo-zero/design-system';
import { Plus } from 'lucide-react';

interface InviteListProps {
  invites: Invite[];
  onRevoke: (invite: Invite) => void;
  onCreateInvite?: () => void;
}

export function InviteList({
  invites,
  onRevoke,
  onCreateInvite,
}: InviteListProps) {
  return (
    <Card>
      <CardHeader>
        <div className='flex items-center justify-between'>
          <div>
            <CardTitle>Convites Pendentes</CardTitle>
            <p className='text-sm text-muted-foreground'>
              Gerencie os convites para sua empresa
            </p>
          </div>
          {onCreateInvite && (
            <Button onClick={onCreateInvite} size='sm'>
              <Plus className='w-4 h-4 mr-2' />
              Convidar
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {invites.length === 0 ? (
          <div className='py-4 text-center text-muted-foreground'>
            Nenhum convite pendente
          </div>
        ) : (
          <ul className='space-y-4'>
            {invites.map((invite) => (
              <li
                key={invite.id}
                className='flex items-center justify-between rounded-md border p-4'
              >
                <div>
                  <h4 className='font-medium'>{invite.email}</h4>
                  <div className='space-y-1 text-sm text-muted-foreground'>
                    <p>
                      Status:{' '}
                      <span className='font-medium'>{invite.status}</span>
                    </p>
                    <p>
                      Expira em:{' '}
                      {new Date(invite.expires_at).toLocaleDateString('pt-BR')}
                    </p>
                  </div>
                </div>
                <Button
                  variant='destructive'
                  size='sm'
                  onClick={() => onRevoke(invite)}
                >
                  Revogar
                </Button>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
