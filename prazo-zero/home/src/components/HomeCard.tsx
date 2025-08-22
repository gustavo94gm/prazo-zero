import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import React from 'react';

interface HomeCardProps {
  href: string;
  titulo: string;
  descricao: string;
}

const HomeCard: React.FC<HomeCardProps> = ({ href, titulo, descricao }) => (
  <Card className='cursor-pointer transition hover:shadow-lg h-full'>
    <a href={href} className='flex flex-col h-full'>
      <CardHeader className='flex flex-col items-center justify-center gap-2 pt-6'>
        <CardTitle className='text-center'>{titulo}</CardTitle>
      </CardHeader>
      <CardContent className='mt-2 flex-grow flex items-center'>
        <p className='text-center text-muted-foreground'>{descricao}</p>
      </CardContent>
    </a>
  </Card>
);

export default HomeCard;
