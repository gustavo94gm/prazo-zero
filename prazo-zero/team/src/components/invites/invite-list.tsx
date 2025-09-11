import type { Invite } from '@/types/invite';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface InviteListProps {
  invites: Invite[];
}

export function InviteList({ invites }: InviteListProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Convites Pendentes</CardTitle>
        <p className='text-sm text-muted-foreground'>
          Gerencie os convites para sua empresa
        </p>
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
                  <p className='text-sm text-muted-foreground'>
                    Convidado por: {invite.invited_by}
                  </p>
                </div>
                <Button variant='destructive' size='sm'>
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
