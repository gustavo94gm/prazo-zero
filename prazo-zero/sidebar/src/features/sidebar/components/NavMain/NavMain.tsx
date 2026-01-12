'use client';

import { CalendarSearch } from 'lucide-react';
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
} from '@/components/ui/sidebar';
import { NavMainItem } from '@/features/sidebar/components/NavMain/NavMainItem';
import type { NavItem } from '@/features/sidebar/types';

interface NavMainProps {
  items: NavItem[];
}

export function NavMain({ items }: NavMainProps) {
  return (
    <SidebarGroup>
      <SidebarGroupLabel className='mb-3'>
        <CalendarSearch className='mr-3' />
        <p className='text-lg'>Prazo-zero</p>
      </SidebarGroupLabel>
      <SidebarMenu>
        {items.map((item) => (
          <NavMainItem key={item.title} item={item} />
        ))}
      </SidebarMenu>
    </SidebarGroup>
  );
}
