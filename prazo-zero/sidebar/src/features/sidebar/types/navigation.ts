import { type LucideIcon } from 'lucide-react';

export interface NavItem {
  title: string;
  url: string;
  icon: LucideIcon;
  isActive?: boolean;
  items?: NavSubItem[];
}

export interface NavSubItem {
  title: string;
  url: string;
}

export interface NavSecondaryItem {
  title: string;
  url: string;
  icon: LucideIcon;
}

export interface User {
  name: string;
  email: string;
  avatar?: string;
}
