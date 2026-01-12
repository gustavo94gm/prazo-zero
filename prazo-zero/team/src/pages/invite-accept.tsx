import { useState } from 'react';
import { useInvites } from '@/hooks/useInvites';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
} from '@prazo-zero/design-system';
import { Button } from '@prazo-zero/design-system';

interface InviteAcceptProps {
  inviteToken: string;
}

export default function InviteAccept({ inviteToken }: InviteAcceptProps) {
  const { invites, loading, error, acceptInvite } = useInvites(
    undefined,
    inviteToken
  );
  const [accepted, setAccepted] = useState(false);

  const invite = invites.length > 0 ? invites[0] : undefined;

  const handleAccept = async () => {
    try {
      await acceptInvite(inviteToken);
      setAccepted(true);
    } catch (error) {
      console.error('Failed to accept invite:', error);
    }
  };

  if (loading) {
    return (
      <div className='flex items-center justify-center min-h-screen'>
        <p className='text-lg text-muted-foreground'>Carregando convite...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className='flex items-center justify-center min-h-screen p-4'>
        <Card className='max-w-md w-full'>
          <CardContent className='pt-6'>
            <div className='text-destructive'>Erro: {error}</div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!invite) {
    return (
      <div className='flex items-center justify-center min-h-screen p-4'>
        <Card className='max-w-md w-full'>
          <CardContent className='pt-6'>
            <div>Convite não encontrado ou expirado</div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (accepted) {
    return (
      <div className='flex items-center justify-center min-h-screen p-4'>
        <Card className='max-w-md w-full'>
          <CardHeader>
            <CardTitle>Convite Aceito!</CardTitle>
          </CardHeader>
          <CardContent>
            <p>Você aceitou o convite com sucesso.</p>
            <p className='mt-2 text-sm text-muted-foreground'>
              Você agora faz parte da empresa.
            </p>
          </CardContent>
          <CardFooter>
            <Button onClick={() => (window.location.href = '/')}>
              Ir para o Painel
            </Button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  return (
    <div className='flex items-center justify-center min-h-screen p-4'>
      <Card className='max-w-md w-full'>
        <CardHeader>
          <CardTitle>Convite para Empresa</CardTitle>
        </CardHeader>
        <CardContent>
          <p>
            Você foi convidado para se juntar à empresa através do email{' '}
            {invite.email}.
          </p>
          <div className='mt-4 space-y-2 text-sm text-muted-foreground'>
            <p>
              Status: <span className='font-medium'>{invite.status}</span>
            </p>
            <p>
              Expira em:{' '}
              {new Date(invite.expires_at).toLocaleDateString('pt-BR')}
            </p>
          </div>
        </CardContent>
        <CardFooter className='flex gap-4'>
          <Button onClick={handleAccept} className='flex-1'>
            Aceitar Convite
          </Button>
          <Button
            variant='outline'
            className='flex-1'
            onClick={() => (window.location.href = '/')}
          >
            Recusar
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
