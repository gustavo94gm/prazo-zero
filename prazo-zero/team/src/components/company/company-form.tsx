import { useState, useEffect } from 'react';
import { Button } from '@prazo-zero/design-system';
import { Label } from '@prazo-zero/design-system';
import { Input } from '@prazo-zero/design-system';
import type { Company } from '@/types/company';

interface CompanyFormProps {
  onSubmit: (name: string, settings?: unknown) => void;
  initialData?: Company;
  onCancel?: () => void;
}

export function CompanyForm({
  onSubmit,
  initialData,
  onCancel,
}: CompanyFormProps) {
  const [name, setName] = useState('');

  useEffect(() => {
    if (initialData) {
      setName(initialData.name);
    }
  }, [initialData]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      onSubmit(name, initialData?.settings);
      setName('');
    }
  };

  return (
    <div className='mb-4 rounded-md border p-4'>
      <form onSubmit={handleSubmit} className='space-y-4'>
        <div className='space-y-2'>
          <Label htmlFor='companyName'>Nome da Empresa</Label>
          <Input
            id='companyName'
            type='text'
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder='Nome da empresa'
            required
          />
        </div>
        <div className='flex gap-2'>
          <Button type='submit'>
            {initialData ? 'Atualizar' : 'Criar'} Empresa
          </Button>
          {onCancel && (
            <Button type='button' variant='outline' onClick={onCancel}>
              Cancelar
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}
