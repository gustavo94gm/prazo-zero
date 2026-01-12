import { useState, useEffect } from 'react';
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
import type { Company } from '@/types/company';

interface CompanyEditModalProps {
  company: Company | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (name: string, settings?: unknown) => Promise<void>;
}

export function CompanyEditModal({
  company,
  open,
  onOpenChange,
  onSave,
}: CompanyEditModalProps) {
  const [name, setName] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (company) {
      setName(company.name);
    }
  }, [company]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !company) return;

    setIsSaving(true);
    try {
      await onSave(name, company.settings);
      onOpenChange(false);
      setName('');
    } catch (error) {
      console.error('Error saving company:', error);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Editar Empresa</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className='space-y-4 py-4'>
            <div className='space-y-2'>
              <Label htmlFor='edit-company-name'>Nome da Empresa</Label>
              <Input
                id='edit-company-name'
                type='text'
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder='Nome da empresa'
                required
                disabled={isSaving}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              type='button'
              variant='outline'
              onClick={() => onOpenChange(false)}
              disabled={isSaving}
            >
              Cancelar
            </Button>
            <Button type='submit' disabled={isSaving || !name.trim()}>
              {isSaving ? 'Salvando...' : 'Salvar Alterações'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
