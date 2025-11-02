import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@prazo-zero/design-system';
import { Button } from '@prazo-zero/design-system';
import { Label } from '@prazo-zero/design-system';
import { Input } from '@prazo-zero/design-system';

interface InviteCreateModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSend: (email: string) => Promise<void>;
}

export function InviteCreateModal({
  open,
  onOpenChange,
  onSend,
}: InviteCreateModalProps) {
  const [email, setEmail] = useState('');
  const [isSending, setIsSending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    setIsSending(true);
    try {
      await onSend(email);
      setEmail('');
      onOpenChange(false);
    } catch (error) {
      console.error('Error sending invite:', error);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Enviar Convite</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className='space-y-4 py-4'>
            <div className='space-y-2'>
              <Label htmlFor='invite-email'>Email do Convidado</Label>
              <Input
                id='invite-email'
                type='email'
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder='exemplo@email.com'
                required
                disabled={isSending}
              />
              <p className='text-xs text-muted-foreground'>
                Um convite será enviado para este email para se juntar à
                empresa.
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button
              type='button'
              variant='outline'
              onClick={() => onOpenChange(false)}
              disabled={isSending}
            >
              Cancelar
            </Button>
            <Button type='submit' disabled={isSending || !email.trim()}>
              {isSending ? 'Enviando...' : 'Enviar Convite'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
