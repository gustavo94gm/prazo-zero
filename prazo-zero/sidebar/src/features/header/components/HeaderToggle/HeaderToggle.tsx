import { SidebarIcon } from 'lucide-react';
import { Button } from '@prazo-zero/design-system';
import { useSidebar } from '@/components/ui/use-sidebar-context';

export function HeaderToggle() {
  const { toggleSidebar } = useSidebar();

  return (
    <Button
      className='h-8 w-8'
      variant='ghost'
      size='icon'
      onClick={toggleSidebar}
    >
      <SidebarIcon />
    </Button>
  );
}
