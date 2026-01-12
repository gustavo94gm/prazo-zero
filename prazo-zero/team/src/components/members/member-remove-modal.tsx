import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@prazo-zero/design-system';
import { Button } from '@prazo-zero/design-system';
import type { Member } from '@/types/member';

interface MemberRemoveModalProps {
  member: Member | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => Promise<void>;
}

export function MemberRemoveModal({
  member,
  open,
  onOpenChange,
  onConfirm,
}: MemberRemoveModalProps) {
  const handleConfirm = async () => {
    await onConfirm();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Remover Membro</DialogTitle>
          <DialogDescription>
            Tem certeza que deseja remover{' '}
            <strong>{member?.display_name || member?.email}</strong> da empresa?
          </DialogDescription>
        </DialogHeader>
        <div className='py-4'>
          <p className='text-sm text-muted-foreground'>
            Esta ação não pode ser desfeita. O membro perderá acesso a todas as
            funcionalidades da empresa.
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
            Remover Membro
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
