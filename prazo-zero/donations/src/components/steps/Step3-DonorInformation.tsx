import { useState } from 'react';
import { formatPhoneBR, isValidPhoneBR, extractDigits } from '../../lib/utils';
import type { DonorInfo } from '../../types/donation';
import {
  Button,
  Input,
  Label,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from '@prazo-zero/design-system';

interface DonorInformationProps {
  onSubmitInfo: (info: DonorInfo) => void;
  onBack: () => void;
  onNext: () => void;
}

export default function DonorInformation({
  onSubmitInfo,
  onBack,
  onNext,
}: DonorInformationProps) {
  const [formData, setFormData] = useState<DonorInfo>({
    name: '',
    marketName: '',
    contact: '',
    address: '',
  });

  const [errors, setErrors] = useState<
    Partial<Record<keyof DonorInfo, string>>
  >({});

  const validate = (): boolean => {
    const newErrors: Partial<Record<keyof DonorInfo, string>> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Nome é obrigatório';
    }

    if (!formData.marketName.trim()) {
      newErrors.marketName = 'Nome do mercado é obrigatório';
    }

    if (!formData.contact.trim()) {
      newErrors.contact = 'Contato é obrigatório';
    } else if (!isValidPhoneBR(formData.contact)) {
      newErrors.contact = 'Contato inválido. Informe um telefone com DDD.';
    }

    if (!formData.address.trim()) {
      newErrors.address = 'Endereço é obrigatório';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validate()) {
      onSubmitInfo(formData);
      onNext();
    }
  };

  const handleChange = (field: keyof DonorInfo, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handlePhoneChange = (raw: string) => {
    const digits = extractDigits(raw).slice(0, 11);
    const formatted = formatPhoneBR(digits);
    setFormData((prev) => ({ ...prev, contact: formatted }));
    if (errors.contact) setErrors((prev) => ({ ...prev, contact: undefined }));
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Informações do Doador</CardTitle>
        <CardDescription>
          Preencha seus dados para concluir a doação
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className='space-y-4'>
          <div className='space-y-2'>
            <Label htmlFor='name'>Nome Completo *</Label>
            <Input
              id='name'
              placeholder='Seu nome completo'
              value={formData.name}
              onChange={(e) => handleChange('name', e.target.value)}
              className={errors.name ? 'border-red-500' : ''}
            />
            {errors.name && (
              <p className='text-sm text-red-600'>{errors.name}</p>
            )}
          </div>

          <div className='space-y-2'>
            <Label htmlFor='marketName'>Nome do Mercado *</Label>
            <Input
              id='marketName'
              placeholder='Nome do estabelecimento'
              value={formData.marketName}
              onChange={(e) => handleChange('marketName', e.target.value)}
              className={errors.marketName ? 'border-red-500' : ''}
            />
            {errors.marketName && (
              <p className='text-sm text-red-600'>{errors.marketName}</p>
            )}
          </div>

          <div className='space-y-2'>
            <Label htmlFor='contact'>Contato (Telefone/WhatsApp) *</Label>
            <Input
              id='contact'
              placeholder='(00) 00000-0000'
              type='tel'
              inputMode='numeric'
              maxLength={15}
              value={formData.contact}
              onChange={(e) => handlePhoneChange(e.target.value)}
              className={errors.contact ? 'border-red-500' : ''}
            />
            {errors.contact && (
              <p className='text-sm text-red-600'>{errors.contact}</p>
            )}
          </div>

          <div className='space-y-2'>
            <Label htmlFor='address'>Endereço Completo *</Label>
            <Input
              id='address'
              placeholder='Rua, número, bairro, cidade, estado'
              value={formData.address}
              onChange={(e) => handleChange('address', e.target.value)}
              className={errors.address ? 'border-red-500' : ''}
            />
            {errors.address && (
              <p className='text-sm text-red-600'>{errors.address}</p>
            )}
          </div>
        </div>
      </CardContent>
      <CardFooter className='flex justify-between'>
        <Button variant='outline' onClick={onBack}>
          Voltar
        </Button>
        <Button onClick={handleNext}>Próximo</Button>
      </CardFooter>
    </Card>
  );
}
