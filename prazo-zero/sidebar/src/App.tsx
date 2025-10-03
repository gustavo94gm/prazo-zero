import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar';
import { AppSidebar } from '@/features/sidebar';
import { SiteHeader } from '@/features/header';
import { ProtectedRoute } from '@/features/auth/components/ProtectedRoute/';
import RemoteHome from '@/remote/RemoteHome';
import RemoteInventoryControl from '@/remote/RemoteInventoryControl';
import RemoteTeam from '@/remote/RemoteTeam';
import RemoteInventoryRegister from '@/remote/RemoteInventoryRegister';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import React from 'react';

const RemoteAuth = React.lazy(() => import('authentication/AuthApp'));

export default function Page() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path='/auth/*'
          element={
            <React.Suspense fallback={<div>Carregando Autenticação...</div>}>
              <RemoteAuth />
            </React.Suspense>
          }
        />
        <Route
          path='/*'
          element={
            <ProtectedRoute>
              <div className='[--header-height:calc(--spacing(14))]'>
                <SidebarProvider className='flex flex-col'>
                  <SiteHeader />
                  <div className='flex flex-1'>
                    <AppSidebar />
                    <SidebarInset className='p-3 max-w-[calc(100%-var(--sidebar-width))]'>
                      <Routes>
                        <Route path='/' element={<RemoteHome />} />
                        <Route
                          path='/inventory'
                          element={<RemoteInventoryControl />}
                        />
                        <Route path='/team/*' element={<RemoteTeam />} />
                        <Route
                          path='/inventory/register'
                          element={
                            <React.Suspense fallback={<div>Carregando...</div>}>
                              <RemoteInventoryRegister />
                            </React.Suspense>
                          }
                        />
                      </Routes>
                    </SidebarInset>
                  </div>
                </SidebarProvider>
              </div>
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
