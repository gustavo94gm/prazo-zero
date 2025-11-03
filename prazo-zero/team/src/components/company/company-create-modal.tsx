import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  Label,
  Input,
  Button,
} from '@prazo-zero/design-system';

interface CompanyCreateModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreate: (name: string) => Promise<void>;
}

export function CompanyCreateModal({
  open,
  onOpenChange,
  onCreate,
}: CompanyCreateModalProps) {
  const [name, setName] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setIsCreating(true);
    try {
      await onCreate(name);
      setName('');
      onOpenChange(false);
    } catch (error) {
      console.error('Error creating company:', error);
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Criar Nova Empresa</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className='space-y-4 py-4'>
            <div className='space-y-2'>
              <Label htmlFor='company-name'>Nome da Empresa</Label>
              <Input
                id='company-name'
                type='text'
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder='Digite o nome da empresa'
                required
                disabled={isCreating}
              />
              <p className='text-xs text-muted-foreground'>
                Este será o nome oficial da sua empresa no sistema.
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button
              type='button'
              variant='outline'
              onClick={() => onOpenChange(false)}
              disabled={isCreating}
            >
              Cancelar
            </Button>
            <Button type='submit' disabled={isCreating || !name.trim()}>
              {isCreating ? 'Criando...' : 'Criar Empresa'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
