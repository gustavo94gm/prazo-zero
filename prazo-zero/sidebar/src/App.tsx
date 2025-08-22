import { AppSidebar } from '@/components/app-sidebar';
import { SiteHeader } from '@/components/site-header';
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar';
import RemoteHome from './remote/RemoteHome';

export default function Page() {
  return (
    <div className='[--header-height:calc(--spacing(14))]'>
      <SidebarProvider className='flex flex-col'>
        <SiteHeader />
        <div className='flex flex-1'>
          <AppSidebar />
          <SidebarInset className='p-3'>
            <RemoteHome />
          </SidebarInset>
        </div>
      </SidebarProvider>
    </div>
  );
}
