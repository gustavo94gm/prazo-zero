import type { Member } from '@/types/member';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface MemberListProps {
  members: Member[];
}

export function MemberList({ members }: MemberListProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Lista de Membros</CardTitle>
        <p className='text-sm text-muted-foreground'>
          Gerencie os membros da sua empresa
        </p>
      </CardHeader>
      <CardContent>
        {members.length === 0 ? (
          <div className='py-4 text-center text-muted-foreground'>
            Nenhum membro encontrado
          </div>
        ) : (
          <ul className='space-y-4'>
            {members.map((member) => (
              <li
                key={member.id}
                className='flex items-center justify-between rounded-md border p-4'
              >
                <div>
                  <h4 className='font-medium'>
                    {member.display_name || member.email}
                  </h4>
                  <p className='text-sm text-muted-foreground'>
                    {member.email}
                  </p>
                </div>
                <div className='flex space-x-2'>
                  <Button variant='default' size='sm'>
                    Editar
                  </Button>
                  <Button variant='destructive' size='sm'>
                    Remover
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
