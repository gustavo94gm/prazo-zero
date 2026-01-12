import type { Company } from '@/types/company';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from '@prazo-zero/design-system';
import { Button } from '@prazo-zero/design-system';
import { getUserId } from '@prazo-zero/session';

interface CompanyListProps {
  companies: Company[];
  onEdit: (company: Company) => void;
  onDelete: (company: Company) => void;
  onSelect?: (id: string) => void;
  selectedId?: string;
  defaultId?: string;
}

export function CompanyList({
  companies,
  onEdit,
  onDelete,
  onSelect,
  selectedId,
  defaultId,
}: CompanyListProps) {
  const userId = getUserId();

  return (
    <div className='mt-4 space-y-4'>
      {companies.length === 0 ? (
        <Card>
          <CardContent className='py-8 text-center text-muted-foreground'>
            Nenhuma empresa encontrada
          </CardContent>
        </Card>
      ) : (
        companies.map((company) => (
          <Card
            key={company.id}
            className={`${
              onSelect
                ? 'cursor-pointer hover:bg-accent/50 transition-colors'
                : ''
            } ${
              company.id === selectedId || company.id === defaultId
                ? 'border-green-700'
                : ''
            }`}
            onClick={() => onSelect?.(company.id)}
          >
            <CardHeader>
              <CardTitle className='flex items-center justify-between'>
                <span>{company.name}</span>
                {company.owner_id === userId && (
                  <div
                    className='flex gap-2'
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Button
                      variant='outline'
                      size='sm'
                      onClick={() => onEdit(company)}
                    >
                      Editar
                    </Button>
                    <Button
                      variant='destructive'
                      size='sm'
                      onClick={() => onDelete(company)}
                    >
                      Excluir
                    </Button>
                  </div>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className='space-y-1 text-sm text-muted-foreground'>
                <p>
                  Status: <span className='font-medium'>{company.status}</span>
                </p>
                <p>
                  Criada em:{' '}
                  {new Date(company.created_at).toLocaleDateString('pt-BR')}
                </p>
              </div>
            </CardContent>
          </Card>
        ))
      )}
    </div>
  );
}
