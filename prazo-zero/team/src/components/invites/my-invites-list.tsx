import type { Invite } from '@/types/invite';
import { Card, CardHeader, CardTitle, CardContent, Button } from '@prazo-zero/design-system';

interface MyInvitesListProps {
  invites: Invite[];
  loading?: boolean;
  onAccept: (invite: Invite) => void;
  onDecline: (invite: Invite) => void;
}

export function MyInvitesList({ invites, loading, onAccept, onDecline }: MyInvitesListProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Seus Convites Pendentes</CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className='py-4 text-center text-muted-foreground'>Carregando...</div>
        ) : invites.length === 0 ? (
          <div className='py-4 text-center text-muted-foreground'>Nenhum convite pendente</div>
        ) : (
          <ul className='space-y-4'>
            {invites.map((invite) => (
              <li key={invite.id} className='flex flex-col md:flex-row md:items-center md:justify-between rounded-md border p-4 gap-4'>
                <div className='space-y-1'>
                  <p className='font-medium'>Empresa: {invite.company_name || 'Empresa'}</p>
                  <p className='text-sm'>Você foi convidado para entrar com o email <span className='font-medium'>{invite.email}</span>.</p>
                  <p className='text-xs text-muted-foreground'>
                    Convidado por: {invite.invited_by_email || invite.invited_by}
                  </p>
                  <div className='flex flex-wrap gap-4 text-xs text-muted-foreground mt-1'>
                    <span>Convidado em: {new Date(invite.invited_at || invite.created_at).toLocaleDateString('pt-BR')}</span>
                    <span>Expira em: {new Date(invite.expires_at).toLocaleDateString('pt-BR')}</span>
                  </div>
                </div>
                <div className='flex gap-2'>
                  <Button size='sm' onClick={() => onAccept(invite)}>Aceitar</Button>
                  <Button variant='outline' size='sm' onClick={() => onDecline(invite)}>Recusar</Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
