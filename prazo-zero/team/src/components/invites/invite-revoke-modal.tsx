import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@prazo-zero/design-system';
import { Button } from '@prazo-zero/design-system';
import type { Invite } from '@/types/invite';

interface InviteRevokeModalProps {
  invite: Invite | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => Promise<void>;
}

export function InviteRevokeModal({
  invite,
  open,
  onOpenChange,
  onConfirm,
}: InviteRevokeModalProps) {
  const handleConfirm = async () => {
    await onConfirm();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Revogar Convite</DialogTitle>
          <DialogDescription>
            Tem certeza que deseja revogar o convite enviado para{' '}
            <strong>{invite?.email}</strong>?
          </DialogDescription>
        </DialogHeader>
        <div className='py-4'>
          <p className='text-sm text-muted-foreground'>
            Esta ação não pode ser desfeita. O link do convite será invalidado
            imediatamente.
          </p>
        </div>
        <DialogFooter>
          <Button
            type='button'
            variant='outline'
            onClick={() => onOpenChange(false)}
          >
            Cancelar
          </Button>
          <Button type='button' variant='destructive' onClick={handleConfirm}>
            Revogar Convite
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
