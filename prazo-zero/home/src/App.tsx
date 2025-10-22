import Saudacao from './components/Saudacao';
import HomeCardGrid from './components/HomeCardGrid';
import UserInfoCard from './components/UserInfoCard';
import type { CardInfo } from './components/HomeCardGrid';

const cards: CardInfo[] = [
  {
    href: '/',
    titulo: 'Dashboard',
    descricao:
      'Tenha a visão geral de quantos produtos entraram e saíram do seu estoque',
    emBreve: true,
  },
  {
    href: '/',
    titulo: 'Avisos de validade',
    descricao:
      'Acompanhe a validade de todos os seus produtos, incluindo produtos com validade próxima',
    emBreve: true,
  },
  {
    href: '/',
    titulo: 'Controle',
    descricao: 'Gerencie todos os seus produtos cadastrados em nosso sistema',
    emBreve: true,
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
