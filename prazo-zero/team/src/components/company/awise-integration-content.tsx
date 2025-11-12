import { useMemo, useState } from 'react';
import {
  Button,
  Input,
  Label,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@prazo-zero/design-system';
import type { Company } from '@/types/company';
import { toast } from 'sonner';

type Updates = {
  name?: string;
  settings?: unknown;
  awise_api_token?: string | null;
  awise_company?: string | null;
  awise_branch?: string | null;
  awise_disconnect?: boolean;
};

interface Props {
  company: Company | null;
  onUpdate: (id: string, updates: Updates) => Promise<void>;
  canManageIntegration?: boolean;
}

export default function AwiseIntegrationContent({
  company,
  onUpdate,
  canManageIntegration = true,
}: Props) {
  const awiseConfigured = useMemo(
    () => Boolean(company?.awise_company && company?.awise_branch),
    [company]
  );

  const awiseBranches: string[] = useMemo(() => {
    const list = (company as any)?.settings?.awise_branches;
    return Array.isArray(list) ? (list as string[]) : [];
  }, [company]);

  const hasMultipleBranches = awiseBranches.length > 1;
  const processing = Boolean((company as any)?.settings?.awise_processing);

  const [selectedBranch, setSelectedBranch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [tokenInput, setTokenInput] = useState('');
  const [savingToken, setSavingToken] = useState(false);
  const [confirmingBranch, setConfirmingBranch] = useState(false);
  const [disconnecting, setDisconnecting] = useState(false);
  const [isDisconnectModalOpen, setIsDisconnectModalOpen] = useState(false);

  const openTokenModal = () => {
    if (!canManageIntegration) return;
    setTokenInput('');
    setIsModalOpen(true);
  };

  const handleSaveToken = async () => {
    if (!company) return;
    const trimmed = tokenInput.trim();
    if (!trimmed) {
      toast.error('Informe o token AWISE');
      return;
    }
    setSavingToken(true);
    try {
      await onUpdate(company.id, { awise_api_token: trimmed });
      toast.success(
        'Token enviado. Estamos processando a empresa e suas filiais.'
      );
      setIsModalOpen(false);
    } catch (e: any) {
      toast.error(e?.message || 'Falha ao salvar token');
    } finally {
      setSavingToken(false);
    }
  };

  const handleConfirmBranch = async () => {
    if (!company) return;
    if (!canManageIntegration) return;
    if (!selectedBranch) {
      toast.error('Selecione uma filial');
      return;
    }
    setConfirmingBranch(true);
    try {
      await onUpdate(company.id, { awise_branch: selectedBranch });
      toast.success('Filial confirmada com sucesso');
    } catch (e: any) {
      toast.error(e?.message || 'Falha ao confirmar filial');
    } finally {
      setConfirmingBranch(false);
    }
  };

  const handleDisconnect = async () => {
    if (!company) return;
    if (!canManageIntegration) return;
    setDisconnecting(true);
    try {
      await onUpdate(company.id, { awise_disconnect: true });
      toast.success('Integração AWISE removida');
      setIsDisconnectModalOpen(false);
    } catch (e: any) {
      toast.error(e?.message || 'Falha ao remover integração');
    } finally {
      setDisconnecting(false);
    }
  };

  const openDisconnectModal = () => {
    if (!canManageIntegration) return;
    setIsDisconnectModalOpen(true);
  };

  return (
    <>
      {!company && (
        <p className='text-sm text-muted-foreground'>Carregando empresa...</p>
      )}
      {company && (
        <>
          <div className='text-sm space-y-1'>
            <p>
              Status:{' '}
              {awiseConfigured ? (
                <span className='font-medium text-green-600'>Configurado</span>
              ) : (
                <span className='font-medium text-yellow-600'>Pendente</span>
              )}
            </p>
            <p>
              Empresa AWISE:{' '}
              <span className='font-mono'>{company.awise_company || '—'}</span>
            </p>
            <p>
              Filial AWISE:{' '}
              <span className='font-mono'>{company.awise_branch || '—'}</span>
            </p>
            {processing && !awiseConfigured && (
              <p className='text-xs text-muted-foreground'>
                Token salvo, processamento em andamento no backend...
              </p>
            )}
            {awiseBranches.length > 0 && !company.awise_branch && (
              <div className='space-y-2 pt-2'>
                <Label htmlFor='awise-branch-select'>Selecionar Filial</Label>
                <Select
                  value={selectedBranch}
                  onValueChange={setSelectedBranch}
                  disabled={confirmingBranch || !canManageIntegration}
                >
                  <SelectTrigger className='w-full'>
                    <SelectValue placeholder='-- escolha --' />
                  </SelectTrigger>
                  <SelectContent>
                    {awiseBranches.map((b) => (
                      <SelectItem key={b} value={b}>
                        {b}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button
                  type='button'
                  onClick={handleConfirmBranch}
                  disabled={
                    confirmingBranch || !selectedBranch || !canManageIntegration
                  }
                >
                  {confirmingBranch ? 'Confirmando...' : 'Confirmar Filial'}
                </Button>
                {hasMultipleBranches && (
                  <p className='text-xs text-muted-foreground'>
                    Múltiplas filiais encontradas. Selecione uma.
                  </p>
                )}
              </div>
            )}
          </div>

          <div className='flex gap-2'>
            <Button
              variant='outline'
              onClick={openTokenModal}
              disabled={!canManageIntegration}
            >
              {awiseConfigured ? 'Atualizar Token' : 'Configurar Integração'}
            </Button>
            {(company.awise_company || company.awise_branch) && (
              <Button
                variant='destructive'
                onClick={openDisconnectModal}
                disabled={disconnecting || !canManageIntegration}
              >
                {disconnecting ? 'Removendo...' : 'Remover Integração'}
              </Button>
            )}
          </div>

          <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Configurar Token AWISE</DialogTitle>
              </DialogHeader>
              <div className='space-y-2'>
                <Label htmlFor='awise-token'>AWISE API Token</Label>
                <Input
                  id='awise-token'
                  type='text'
                  value={tokenInput}
                  placeholder='Cole seu token'
                  onChange={(e) => setTokenInput(e.target.value)}
                  disabled={savingToken}
                />
              </div>
              <DialogFooter>
                <Button
                  variant='outline'
                  type='button'
                  onClick={() => setIsModalOpen(false)}
                  disabled={savingToken}
                >
                  Cancelar
                </Button>
                <Button
                  type='button'
                  onClick={handleSaveToken}
                  disabled={savingToken || !tokenInput.trim()}
                >
                  {savingToken ? 'Salvando...' : 'Salvar Token'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <Dialog
            open={isDisconnectModalOpen}
            onOpenChange={setIsDisconnectModalOpen}
          >
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Remover Integração AWISE</DialogTitle>
              </DialogHeader>
              <p>
                Tem certeza de que deseja remover a integração com AWISE? Esta
                ação não pode ser desfeita.
              </p>
              <DialogFooter>
                <Button
                  variant='outline'
                  type='button'
                  onClick={() => setIsDisconnectModalOpen(false)}
                  disabled={disconnecting}
                >
                  Cancelar
                </Button>
                <Button
                  variant='destructive'
                  type='button'
                  onClick={handleDisconnect}
                  disabled={disconnecting}
                >
                  {disconnecting ? 'Removendo...' : 'Remover'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </>
      )}
    </>
  );
}
