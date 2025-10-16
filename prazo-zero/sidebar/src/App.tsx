import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar';
import { AppSidebar } from '@/features/sidebar';
import { SiteHeader } from '@/features/header';
import { HashRouter } from 'react-router-dom';

export default function Page() {
  return (
    <HashRouter>
      <div className='[--header-height:calc(--spacing(14))]'>
        <SidebarProvider className='flex flex-col'>
          <SiteHeader />
          <div className='flex flex-1'>
            <AppSidebar />
            <SidebarInset className='p-3 max-w-[calc(100%-var(--sidebar-width))]'>
              <div id='sidebar-content-area'></div>
            </SidebarInset>
          </div>
        </SidebarProvider>
      </div>
    </HashRouter>
  );
}
