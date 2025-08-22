import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.tsx';
import { AuthProvider, AuthClient } from '@prazo-zero/auth-sdk';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const authClient = new AuthClient({
  baseURL: 'http://localhost:8000/api/v1/auth',
});

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <AuthProvider authClient={authClient}>
        <App />
      </AuthProvider>
    </QueryClientProvider>
  </StrictMode>
);
