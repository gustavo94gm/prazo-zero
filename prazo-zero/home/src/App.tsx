import Saudacao from './components/Saudacao';
import HomeCardGrid from './components/HomeCardGrid';
import UserInfoCard from './components/UserInfoCard';
import type { CardInfo } from './components/HomeCardGrid';

const cards: CardInfo[] = [
  {
    href: '/',
    titulo: 'Dashboard',
    descricao:
      'Quer saber os dados de quantos produtos, quais, e com que frequência estão sendo vendidos? Esse relatório lhe ajuda com isso.',
    emBreve: true,
  },
  {
    href: '/',
    titulo: 'Avisos de validade',
    descricao:
      'Acompanhe a validade de todos os seus produtos cadastrados, evitando perdas desnecessárias.',
    emBreve: true,
  },
  {
    href: '/inventory-control',
    titulo: 'Controle',
    descricao: 'Gerencie todos os seus produtos cadastrados em nosso sistema',
  },
  {
    href: '/',
    titulo: 'Doe',
    descricao:
      'Escolha produtos para doação, sem custos, diretamente para o Mesa Brasil',
    emBreve: true,
  },
  {
    href: '/',
    titulo: 'Cadastro de produtos',
    descricao:
      'Cadastre novos produtos no sistema, incluindo informações detalhadas',
    emBreve: true,
  },
];

export default function Home() {
  return (
    <div className='mx-auto max-w-6xl px-4 py-8'>
      <Saudacao />
      <div className='mb-8'>
        {import.meta.env.MODE === 'development' && <UserInfoCard />}
      </div>
      <HomeCardGrid cards={cards} />
    </div>
  );
}
