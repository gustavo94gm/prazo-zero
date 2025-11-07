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
  {
    href: '/team',
    titulo: 'Equipe',
    descricao:
      'Gerencie a sua equipe/empresa de modo geral: membros, ativar/desativar/remover usuários, convidar novos membros.',
  },
];

export default function Home() {
  return (
    <div className='p-5'>
      <Saudacao />
      <div className='mb-8'>
        {import.meta.env.MODE === 'development' && <UserInfoCard />}
      </div>
      <HomeCardGrid cards={cards} />
    </div>
  );
}
