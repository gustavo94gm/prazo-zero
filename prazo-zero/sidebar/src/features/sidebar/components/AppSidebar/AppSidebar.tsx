import * as React from 'react';
import { NavMain } from '@/features/sidebar/components/NavMain';
import { NavSecondary } from '@/features/sidebar/components/NavSecondary';
import { NavUser } from '@/features/sidebar/components/NavUser';
import { SidebarBrand } from '@/features';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
} from '@/components/ui/sidebar';
import {
  navigationData,
  secondaryNavigationData,
} from '@/features/sidebar/config';

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar className='h-screen' {...props}>
      <SidebarHeader>
        <SidebarBrand />
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={navigationData} />
        <NavSecondary items={secondaryNavigationData} className='mt-auto' />
      </SidebarContent>
      <SidebarFooter>
        <NavUser />
      </SidebarFooter>
    </Sidebar>
  );
}
