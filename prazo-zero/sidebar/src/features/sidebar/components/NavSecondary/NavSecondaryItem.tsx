import { SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar';
import { Badge } from '@prazo-zero/design-system';
import type { NavSecondaryItem as NavSecondaryItemType } from '@/features/sidebar/types';

interface NavSecondaryItemProps {
  item: NavSecondaryItemType;
}

export function NavSecondaryItem({ item }: NavSecondaryItemProps) {
  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>, url: string) => {
    e.preventDefault();
    if (url === '#') return;

    if ((window as any).singleSpaNavigate) {
      (window as any).singleSpaNavigate(url);
    } else {
      window.history.pushState({}, '', url);
    }
  };

  return (
    <SidebarMenuItem key={item.title}>
      <SidebarMenuButton asChild size='sm'>
        <a href={item.url} onClick={(e) => handleClick(e, item.url)}>
          <item.icon />
          <span>{item.title}</span>
          {item.badge && (
            <Badge variant='em_breve' className='ml-auto'>
              {item.badge}
            </Badge>
          )}
        </a>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}
