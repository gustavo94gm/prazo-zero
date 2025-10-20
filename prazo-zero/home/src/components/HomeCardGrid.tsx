import React from 'react';
import HomeCard from './HomeCard';

export interface CardInfo {
  href: string;
  titulo: string;
  descricao: string;
  emBreve?: boolean;
}

interface HomeCardGridProps {
  cards: CardInfo[];
}

const HomeCardGrid: React.FC<HomeCardGridProps> = ({ cards }) => (
  <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6'>
    {cards.map((card, idx) => (
      <HomeCard key={idx} {...card} />
    ))}
  </div>
);

export default HomeCardGrid;
