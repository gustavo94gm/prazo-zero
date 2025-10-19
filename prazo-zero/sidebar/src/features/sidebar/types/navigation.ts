import { type LucideIcon } from 'lucide-react';

export interface NavItem {
  title: string;
  url: string;
  icon: LucideIcon;
  isActive?: boolean;
  items?: NavSubItem[];
  badge?: string;
}

export interface NavSubItem {
  title: string;
  url: string;
  badge?: string;
}

export interface NavSecondaryItem {
  title: string;
  url: string;
  icon: LucideIcon;
  badge?: string;
}

export interface User {
  name: string;
  email: string;
  avatar?: string;
}
