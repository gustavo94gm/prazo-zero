import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import { App } from '@/app/App';
import { RouterProvider, ToastProvider } from '@/app/providers';

if (!(window as any).singleSpaNavigate) {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <RouterProvider>
        <App />
        <ToastProvider />
      </RouterProvider>
    </StrictMode>
  );
}
