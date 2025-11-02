import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@prazo-zero/design-system';
import { Button } from '@prazo-zero/design-system';
import type { Company } from '@/types/company';

interface CompanyDeleteModalProps {
  company: Company | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => Promise<void>;
}

export function CompanyDeleteModal({
  company,
  open,
  onOpenChange,
  onConfirm,
}: CompanyDeleteModalProps) {
  const handleConfirm = async () => {
    await onConfirm();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Excluir Empresa</DialogTitle>
          <DialogDescription>
            Tem certeza que deseja excluir a empresa{' '}
            <strong>{company?.name}</strong>?
          </DialogDescription>
        </DialogHeader>
        <div className='py-4'>
          <p className='text-sm text-muted-foreground'>
            Esta ação não pode ser desfeita. Todos os membros e convites
            associados a esta empresa também serão removidos.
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
            Excluir Empresa
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
