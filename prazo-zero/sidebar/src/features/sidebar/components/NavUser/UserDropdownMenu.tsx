import { useState } from 'react';
import { Bell, LogOut, UserCog } from 'lucide-react';
import {
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from '@prazo-zero/design-system';
import { Badge } from '@prazo-zero/design-system';
import { UserAvatar, UserInfo } from '@/features/sidebar/components/NavUser';
import { UserPreferencesDialog } from './UserPreferencesDialog';
import { clearSession } from '@prazo-zero/session';

interface UserDropdownMenuProps {
  isMobile: boolean;
  avatarSrc?: string;
  displayName: string | null;
  displayEmail: string | null;
  initials: string;
}

export function UserDropdownMenu({
  isMobile,
  avatarSrc,
  displayName,
  displayEmail,
  initials,
}: UserDropdownMenuProps) {
  const [preferencesOpen, setPreferencesOpen] = useState(false);

  const handleLogout = async () => {
    await clearSession();
    window.location.href = '/sign-in';
  };

  return (
    <>
      <DropdownMenuContent
        className='w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg'
        side={isMobile ? 'bottom' : 'right'}
        align='end'
        sideOffset={4}
      >
        <DropdownMenuLabel className='p-0 font-normal'>
          <div className='flex items-center gap-2 px-1 py-1.5 text-left text-sm'>
            <UserAvatar
              avatarSrc={avatarSrc}
              displayName={displayName}
              initials={initials}
            />
            <UserInfo displayName={displayName} displayEmail={displayEmail} />
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem onClick={() => setPreferencesOpen(true)}>
            <UserCog />
            Preferências
          </DropdownMenuItem>
          <DropdownMenuItem>
            <Bell />
            Notificações
            <Badge variant='em_breve' className='ml-auto'>
              Em breve
            </Badge>
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleLogout}>
          <LogOut />
          Sair
        </DropdownMenuItem>
      </DropdownMenuContent>

      <UserPreferencesDialog
        open={preferencesOpen}
        onOpenChange={setPreferencesOpen}
      />
    </>
  );
}
