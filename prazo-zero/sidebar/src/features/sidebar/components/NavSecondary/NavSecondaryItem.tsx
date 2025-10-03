import { Link } from 'react-router-dom';
import { SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar';
import type { NavSecondaryItem as NavSecondaryItemType } from '@/features/sidebar/types';

interface NavSecondaryItemProps {
  item: NavSecondaryItemType;
}

export function NavSecondaryItem({ item }: NavSecondaryItemProps) {
  return (
    <SidebarMenuItem key={item.title}>
      <SidebarMenuButton asChild size='sm'>
        <Link to={item.url}>
          <item.icon />
          <span>{item.title}</span>
        </Link>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}
