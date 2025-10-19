import {
  LifeBuoy,
  Send,
  PackageSearch,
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
        url: '/inventory-control',
      },
      {
        title: 'Cadastrar Produto',
        url: '/inventory/register',
      },
    ],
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
