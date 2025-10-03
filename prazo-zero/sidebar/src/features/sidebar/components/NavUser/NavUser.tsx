import { ChevronsUpDown } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar';
import { useSidebar } from '@/components/ui/use-sidebar-context';
import { useUserSession } from '@/features/sidebar/hooks';
import { UserAvatar } from '@/features/sidebar/components/NavUser/UserAvatar';
import { UserInfo } from '@/features/sidebar/components/NavUser/UserInfo';
import { UserDropdownMenu } from '@/features/sidebar/components/NavUser/UserDropdownMenu';

export function NavUser() {
  const { isMobile } = useSidebar();
  const { displayName, displayEmail, avatarSrc, initials } = useUserSession();

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size='lg'
              className='data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground'
            >
              <UserAvatar
                avatarSrc={avatarSrc}
                displayName={displayName}
                initials={initials}
              />
              <UserInfo displayName={displayName} displayEmail={displayEmail} />
              <ChevronsUpDown className='ml-auto size-4' />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <UserDropdownMenu
            isMobile={isMobile}
            avatarSrc={avatarSrc}
            displayName={displayName}
            displayEmail={displayEmail}
            initials={initials}
          />
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
