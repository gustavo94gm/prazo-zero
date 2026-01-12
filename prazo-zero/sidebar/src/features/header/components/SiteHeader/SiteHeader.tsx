import { Separator } from '@prazo-zero/design-system';
import { HeaderToggle, HeaderBreadcrumb, HeaderActions } from '@/features';

export function SiteHeader() {
  return (
    <header className='bg-background sticky top-0 z-50 flex w-full items-center border-b'>
      <div className='flex h-(--header-height) w-full items-center gap-2 px-4'>
        <HeaderToggle />
        <Separator orientation='vertical' className='mr-2 h-4' />
        <HeaderBreadcrumb />
        <HeaderActions />
      </div>
    </header>
  );
}
