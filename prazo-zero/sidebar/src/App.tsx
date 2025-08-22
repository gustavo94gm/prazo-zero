import { AppSidebar } from '@/components/app-sidebar';
import { SiteHeader } from '@/components/site-header';
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar';
import RemoteHome from './remote/RemoteHome';
import RemoteInventoryControl from './remote/RemoteInventoryControl';
import { BrowserRouter, Routes, Route } from 'react-router-dom';

export default function Page() {
  return (
    <BrowserRouter>
      <div className='[--header-height:calc(--spacing(14))]'>
        <SidebarProvider className='flex flex-col'>
          <SiteHeader />
          <div className='flex flex-1'>
            <AppSidebar />
            <SidebarInset className='p-3 max-w-[calc(100%-var(--sidebar-width))]'>
              <Routes>
                <Route path='/' element={<RemoteHome />} />
                <Route path='/inventory' element={<RemoteInventoryControl />} />
                {/* <Route path='/donations' element={<OutroComponente />} /> */}
              </Routes>
            </SidebarInset>
          </div>
        </SidebarProvider>
      </div>
    </BrowserRouter>
  );
}
