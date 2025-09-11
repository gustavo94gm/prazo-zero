import type { Company } from '@/types/company';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface CompanyListProps {
  companies: Company[];
}

export function CompanyList({ companies }: CompanyListProps) {
  return (
    <div className='mt-4 space-y-4'>
      {companies.map((company) => (
        <Card key={company.id}>
          <CardHeader>
            <CardTitle className='flex items-center justify-between'>
              <span>{company.name}</span>
              <Badge variant='secondary'>{company.status}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className='text-sm text-muted-foreground'>ID: {company.id}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
