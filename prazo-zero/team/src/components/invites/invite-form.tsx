import { useState } from 'react';
import { Button } from '@prazo-zero/design-system';
import { Label } from '@prazo-zero/design-system';
import { Input } from '@prazo-zero/design-system';

interface InviteFormProps {
  onCreateInvite: (email: string) => void;
}

export function InviteForm({ onCreateInvite }: InviteFormProps) {
  const [email, setEmail] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      onCreateInvite(email);
      setEmail('');
    }
  };

  return (
    <div className='space-y-4 rounded-md border p-4'>
      <h3 className='text-lg font-medium'>Criar Convite</h3>
      <form onSubmit={handleSubmit} className='space-y-4'>
        <div className='space-y-2'>
          <Label htmlFor='inviteEmail'>Email para Convite</Label>
          <Input
            id='inviteEmail'
            type='email'
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder='Digite o email para convite'
            required
          />
        </div>
        <Button type='submit' className='w-full'>
          Criar Convite
        </Button>
      </form>
    </div>
  );
}
