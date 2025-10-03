import {
  LifeBuoy,
  Send,
  Settings2,
  PackageSearch,
  PackagePlus,
  Home as LucideHome,
  HeartHandshake,
  Users,
} from 'lucide-react';
import type { NavItem, NavSecondaryItem } from '@/features/sidebar/types';

export const navigationData: NavItem[] = [
  {
    title: 'Página Inicial',
    url: '/',
    icon: LucideHome,
  },
  {
    title: 'Produtos',
    url: '#',
    icon: PackageSearch,
    items: [
      {
        title: 'Produtos cadastrados',
        url: '/inventory',
      },
      {
        title: 'Avisos de validade',
        url: '#',
      },
      {
        title: 'Cadastrar Produto',
        url: '/inventory/register',
      },
    ],
  },
  {
    title: 'Cadastrar Produto',
    url: '/inventory/register',
    icon: PackagePlus,
  },
  {
    title: 'Doações',
    url: '/donations',
    icon: HeartHandshake,
  },
  {
    title: 'Equipe',
    url: '/team',
    icon: Users,
  },
  {
    title: 'Configurações',
    url: '#',
    icon: Settings2,
    items: [
      {
        title: 'Geral',
        url: '#',
      },
    ],
  },
];

export const secondaryNavigationData: NavSecondaryItem[] = [
  {
    title: 'Suporte',
    url: '#',
    icon: LifeBuoy,
  },
  {
    title: 'Feedback',
    url: '#',
    icon: Send,
  },
];
