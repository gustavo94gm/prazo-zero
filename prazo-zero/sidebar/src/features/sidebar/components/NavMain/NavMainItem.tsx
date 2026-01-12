import { ChevronRight } from 'lucide-react';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@prazo-zero/design-system';
import {
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from '@/components/ui/sidebar';
import { Badge } from '@prazo-zero/design-system';
import type { NavItem } from '@/features/sidebar/types';

interface NavMainItemProps {
  item: NavItem;
}

export function NavMainItem({ item }: NavMainItemProps) {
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
    <Collapsible
      key={item.title}
      asChild
      defaultOpen={item.isActive}
      className='group/collapsible'
    >
      <SidebarMenuItem>
        {item.items?.length ? (
          <CollapsibleTrigger asChild>
            <SidebarMenuButton tooltip={item.title}>
              <item.icon />
              <span>{item.title}</span>
              {item.badge && (
                <Badge variant='em_breve' className='ml-auto'>
                  {item.badge}
                </Badge>
              )}
              <ChevronRight className='ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90' />
            </SidebarMenuButton>
          </CollapsibleTrigger>
        ) : (
          <SidebarMenuButton asChild tooltip={item.title}>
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
        )}
        {item.items?.length ? (
          <CollapsibleContent>
            <SidebarMenuSub>
              {item.items?.map((subItem) => (
                <SidebarMenuSubItem key={subItem.title}>
                  <SidebarMenuSubButton asChild>
                    <a
                      href={subItem.url}
                      onClick={(e) => handleClick(e, subItem.url)}
                    >
                      <span>{subItem.title}</span>
                      {subItem.badge && (
                        <Badge variant='em_breve' className='ml-auto'>
                          {subItem.badge}
                        </Badge>
                      )}
                    </a>
                  </SidebarMenuSubButton>
                </SidebarMenuSubItem>
              ))}
            </SidebarMenuSub>
          </CollapsibleContent>
        ) : null}
      </SidebarMenuItem>
    </Collapsible>
  );
}
