import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@prazo-zero/design-system';
import { Button } from '@prazo-zero/design-system';
import { Label } from '@prazo-zero/design-system';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@prazo-zero/design-system';
import { useUserPreferences } from '../../hooks/use-user-preferences';
import type { UpdateUserPreferencesRequest } from '../../types/user-preferences';
import { Loader2 } from 'lucide-react';

interface UserPreferencesDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function UserPreferencesDialog({
  open,
  onOpenChange,
}: UserPreferencesDialogProps) {
  const { preferences, loading, error, updatePreferences } =
    useUserPreferences();

  const [formData, setFormData] = useState<UpdateUserPreferencesRequest>({
    theme: 'light',
    language: 'pt-BR',
    timezone: 'America/Sao_Paulo',
  });

  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (preferences) {
      setFormData({
        theme: preferences.theme,
        language: preferences.language,
        timezone: preferences.timezone,
      });
    }
  }, [preferences]);

  const handleSave = async () => {
    setSaving(true);
    const success = await updatePreferences(formData);
    setSaving(false);

    if (success) {
      if (formData.theme) {
        const root = window.document.documentElement;
        root.classList.remove('light', 'dark');

        if (formData.theme === 'auto') {
          const systemTheme = window.matchMedia('(prefers-color-scheme: dark)')
            .matches
            ? 'dark'
            : 'light';
          root.classList.add(systemTheme);
        } else {
          root.classList.add(formData.theme);
        }
      }

      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='sm:max-w-[500px]'>
        <DialogHeader>
          <DialogTitle>Preferências</DialogTitle>
          <DialogDescription>
            Personalize sua experiência no sistema
          </DialogDescription>
        </DialogHeader>

        {loading && !preferences ? (
          <div className='flex items-center justify-center py-8'>
            <Loader2 className='h-8 w-8 animate-spin text-muted-foreground' />
          </div>
        ) : error ? (
          <div className='py-4 text-center text-sm text-destructive'>
            {error}
          </div>
        ) : (
          <div className='grid gap-6 py-4'>
            <div className='grid gap-2'>
              <Label htmlFor='theme'>Tema</Label>
              <Select
                value={formData.theme}
                onValueChange={(value) =>
                  setFormData({
                    ...formData,
                    theme: value as 'light' | 'dark' | 'auto',
                  })
                }
              >
                <SelectTrigger id='theme'>
                  <SelectValue placeholder='Selecione o tema' />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='light'>Claro</SelectItem>
                  <SelectItem value='dark'>Escuro</SelectItem>
                  <SelectItem value='auto'>Automático (Sistema)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className='grid gap-2'>
              <Label htmlFor='language'>Idioma</Label>
              <Select
                value={formData.language}
                onValueChange={(value) =>
                  setFormData({
                    ...formData,
                    language: value as 'pt-BR' | 'en-US' | 'es-ES',
                  })
                }
              >
                <SelectTrigger id='language'>
                  <SelectValue placeholder='Selecione o idioma' />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='pt-BR'>Português (Brasil)</SelectItem>
                  <SelectItem value='en-US'>English (US)</SelectItem>
                  <SelectItem value='es-ES'>Español</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className='grid gap-2'>
              <Label htmlFor='timezone'>Fuso Horário</Label>
              <Select
                value={formData.timezone}
                onValueChange={(value) =>
                  setFormData({ ...formData, timezone: value })
                }
              >
                <SelectTrigger id='timezone'>
                  <SelectValue placeholder='Selecione o fuso horário' />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='America/Sao_Paulo'>
                    São Paulo (GMT-3)
                  </SelectItem>
                  <SelectItem value='America/New_York'>
                    Nova York (GMT-5)
                  </SelectItem>
                  <SelectItem value='America/Los_Angeles'>
                    Los Angeles (GMT-8)
                  </SelectItem>
                  <SelectItem value='Europe/London'>Londres (GMT+0)</SelectItem>
                  <SelectItem value='Europe/Paris'>Paris (GMT+1)</SelectItem>
                  <SelectItem value='Asia/Tokyo'>Tóquio (GMT+9)</SelectItem>
                  <SelectItem value='Australia/Sydney'>
                    Sydney (GMT+10)
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        )}

        <DialogFooter>
          <Button
            variant='outline'
            onClick={() => onOpenChange(false)}
            disabled={saving}
          >
            Cancelar
          </Button>
          <Button onClick={handleSave} disabled={saving || loading}>
            {saving ? (
              <>
                <Loader2 className='mr-2 h-4 w-4 animate-spin' />
                Salvando...
              </>
            ) : (
              'Salvar'
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
