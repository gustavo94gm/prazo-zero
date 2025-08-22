import Saudacao from './components/Saudacao';
import HomeCardGrid from './components/HomeCardGrid';
import type { CardInfo } from './components/HomeCardGrid';

const cards: CardInfo[] = [
  {
    href: '/dashboard',
    titulo: 'Dashboard',
    descricao:
      'Tenha a visão geral de quantos produtos entraram e saíram do seu estoque',
  },
  {
    href: '/avisos',
    titulo: 'Avisos de validade',
    descricao:
      'Acompanhe a validade de todos os seus produtos, incluindo produtos com validade próxima',
  },
  {
    href: '/controle',
    titulo: 'Controle',
    descricao: 'Gerencie todos os seus produtos cadastrados em nosso sistema',
  },
  {
    href: '/doe',
    titulo: 'Doe',
    descricao:
      'Escolha produtos para doação, sem custos, diretamente para o Mesa Brasil',
  },
  {
    href: '/cadastro',
    titulo: 'Cadastro de produtos',
    descricao:
      'Cadastre novos produtos no sistema, incluindo informações detalhadas',
  },
];

export default function Home() {
  return (
    <div className='container mx-auto py-8'>
      <Saudacao />
      <HomeCardGrid cards={cards} />
    </div>
  );
}
