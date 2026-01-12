import { useState } from 'react';
import { Button } from '@prazo-zero/design-system';
import { Label } from '@prazo-zero/design-system';
import { Input } from '@prazo-zero/design-system';

interface MemberInviteProps {
  onInvite: (email: string) => void;
}

export function MemberInvite({ onInvite }: MemberInviteProps) {
  const [email, setEmail] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      onInvite(email);
      setEmail('');
    }
  };

  return (
    <div className='space-y-4 rounded-md border p-4'>
      <h3 className='text-lg font-medium'>Convidar Membro</h3>
      <form onSubmit={handleSubmit} className='space-y-4'>
        <div className='space-y-2'>
          <Label htmlFor='memberEmail'>Email do Membro</Label>
          <Input
            id='memberEmail'
            type='email'
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder='Digite o email do membro'
            required
          />
        </div>
        <Button type='submit' className='w-full'>
          Enviar Convite
        </Button>
      </form>
    </div>
  );
}
