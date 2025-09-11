import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface CompanyFormProps {
  onSubmit: (name: string) => void;
}

export function CompanyForm({ onSubmit }: CompanyFormProps) {
  const [name, setName] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(name);
    setName('');
  };

  return (
    <div className='mb-4 rounded-md border p-4'>
      <form onSubmit={handleSubmit} className='space-y-4'>
        <div className='space-y-2'>
          <Label htmlFor='companyName'>Company Name</Label>
          <Input
            id='companyName'
            type='text'
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder='New company name'
          />
        </div>
        <Button type='submit'>Add Company</Button>
      </form>
    </div>
  );
}
