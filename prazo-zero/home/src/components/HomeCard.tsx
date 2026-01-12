import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@prazo-zero/design-system';
import { Badge } from '@prazo-zero/design-system';
import React from 'react';

interface HomeCardProps {
  href: string;
  titulo: string;
  descricao: string;
  emBreve?: boolean;
}

const HomeCard: React.FC<HomeCardProps> = ({
  href,
  titulo,
  descricao,
  emBreve = false,
}) => {
  const handleClick = (
    e: React.MouseEvent<HTMLAnchorElement, MouseEvent>,
    url: string
  ) => {
    e.preventDefault();
    if (url === '#') return;

    if ((window as any).singleSpaNavigate) {
      (window as any).singleSpaNavigate(url);
    } else {
      window.history.pushState({}, '', url);
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
  };

  return (
    <Card className='cursor-pointer transition hover:shadow-lg h-full'>
      <a
        href={href}
        className='flex flex-col h-full'
        onClick={(e) => handleClick(e, href)}
      >
        <CardHeader className='flex flex-col items-center justify-center gap-2 pt-6'>
          <div className='flex items-center gap-2'>
            <CardTitle className='text-center'>{titulo}</CardTitle>
            {emBreve && <Badge variant='em_breve'>Em breve</Badge>}
          </div>
        </CardHeader>
        <CardContent className='mt-2 flex-grow flex items-center'>
          <p className='text-center text-muted-foreground'>{descricao}</p>
        </CardContent>
      </a>
    </Card>
  );
};

export default HomeCard;
