import { useState, useEffect } from 'react';
import {
  Button,
  Input,
  Label,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@prazo-zero/design-system';
import type { Company, CompanySettings } from '@/types/company';
import { toast } from 'sonner';
import { sessionManager } from '@prazo-zero/session';

type Updates = {
  name?: string;
  settings?: CompanySettings;
};

interface ExpiryNotificationSettingsProps {
  company: Company | null;
  onUpdate: (id: string, updates: Updates) => Promise<void>;
  canManageSettings?: boolean;
}

export default function ExpiryNotificationSettings({
  company,
  onUpdate,
  canManageSettings = true,
}: ExpiryNotificationSettingsProps) {
  const [daysBeforeExpiry, setDaysBeforeExpiry] = useState<string>('7');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (company?.settings?.notification_days_before_expiry !== undefined) {
      setDaysBeforeExpiry(
        String(company.settings.notification_days_before_expiry)
      );
    }
  }, [company]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!company) return;

    const days = parseInt(daysBeforeExpiry, 10);
    if (isNaN(days) || days < 1) {
      toast.error('O número de dias deve ser um valor válido maior que 0');
      return;
    }

    setIsSaving(true);
    try {
      const updatedSettings: CompanySettings = {
        ...company.settings,
        notification_days_before_expiry: days,
      };

      await onUpdate(company.id, { settings: updatedSettings });
      toast.success('Configuração salva com sucesso!');
    } catch (error: any) {
      toast.error(error?.message || 'Falha ao salvar configuração');
    } finally {
      setIsSaving(false);
    }
  };

  const [notificationDays] = useState<number>(() => {
    return sessionManager.getNotificationDaysBeforeExpiry();
  });

  if (!company) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Notificações de Vencimento</CardTitle>
          <CardDescription>
            Configure quando deseja ser notificado sobre produtos próximos ao
            vencimento
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className='text-sm text-muted-foreground'>Carregando...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Notificações de Vencimento</CardTitle>
        <CardDescription>
          Configure quando deseja ser notificado sobre produtos próximos ao
          vencimento
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSave} className='space-y-4'>
          <div className='space-y-2'>
            <Label htmlFor='days-before-expiry'>
              Quantidade de dias antes do vencimento
            </Label>
            <Input
              id='days-before-expiry'
              type='number'
              min='1'
              value={daysBeforeExpiry}
              onChange={(e) => setDaysBeforeExpiry(e.target.value)}
              placeholder='7'
              disabled={isSaving || !canManageSettings}
            />
            <p className='text-xs text-muted-foreground'>
              Você será notificado quando produtos estiverem próximos ao
              vencimento com base no número de dias configurado.
            </p>
            <p className='text-muted-foreground'>
              Você vai ser notificado {notificationDays} dias antes do
              vencimento do produto.
            </p>
          </div>

          <Button
            type='submit'
            disabled={isSaving || !canManageSettings}
            className='w-full sm:w-auto'
          >
            {isSaving ? 'Salvando...' : 'Salvar Configuração'}
          </Button>

          {!canManageSettings && (
            <p className='text-xs text-amber-600'>
              Apenas o proprietário da empresa pode alterar esta configuração.
            </p>
          )}
        </form>
      </CardContent>
    </Card>
  );
}
