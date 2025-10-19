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
        url: '/inventory-register',
        badge: 'Em breve',
      },
    ],
  },
  {
    title: 'Doações',
    url: '/donations',
    icon: HeartHandshake,
    badge: 'Em breve',
  },
  {
    title: 'Equipe',
    url: '/team',
    icon: Users,
    badge: 'Em breve',
  },
];

export const secondaryNavigationData: NavSecondaryItem[] = [
  {
    title: 'Suporte',
    url: '#',
    icon: LifeBuoy,
    badge: 'Em breve',
  },
  {
    title: 'Feedback',
    url: '#',
    icon: Send,
    badge: 'Em breve',
  },
];
