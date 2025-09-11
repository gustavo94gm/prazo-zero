import { useState } from 'react';
import { useInvites } from '@/hooks/useInvites';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';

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
    return <div>Carregando convite...</div>;
  }

  if (error) {
    return (
      <Card className='max-w-md mx-auto'>
        <CardContent className='pt-6'>
          <div className='text-destructive'>Erro: {error}</div>
        </CardContent>
      </Card>
    );
  }

  if (!invite) {
    return (
      <Card className='max-w-md mx-auto'>
        <CardContent className='pt-6'>
          <div>Convite não encontrado</div>
        </CardContent>
      </Card>
    );
  }

  if (accepted) {
    return (
      <Card className='max-w-md mx-auto'>
        <CardHeader>
          <CardTitle>Convite Aceito!</CardTitle>
        </CardHeader>
        <CardContent>
          <p>Você aceitou o convite para se juntar a {invite.company_id}.</p>
        </CardContent>
        <CardFooter>
          <a href='/' className='text-primary hover:underline'>
            Voltar para o painel
          </a>
        </CardFooter>
      </Card>
    );
  }

  return (
    <Card className='max-w-md mx-auto'>
      <CardHeader>
        <CardTitle>Convite para Empresa</CardTitle>
      </CardHeader>
      <CardContent>
        <p>
          Você foi convidado para se juntar à empresa com o email {invite.email}
          .
        </p>
      </CardContent>
      <CardFooter className='flex space-x-4'>
        <Button onClick={handleAccept}>Aceitar Convite</Button>
        <Button variant='outline'>Recusar Convite</Button>
      </CardFooter>
    </Card>
  );
}
