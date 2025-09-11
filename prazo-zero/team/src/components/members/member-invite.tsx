import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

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
          />
        </div>
        <Button type='submit' className='w-full'>
          Enviar Convite
        </Button>
      </form>
    </div>
  );
}
