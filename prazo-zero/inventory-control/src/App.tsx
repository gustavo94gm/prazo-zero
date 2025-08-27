import { RealtimeDataTable } from './components/RealtimeDataTable';
import {
  QueryClient,
  QueryClientProvider,
  useQueryClient,
} from '@tanstack/react-query';
import { AuthProvider } from '@prazo-zero/auth-sdk';
import { authClient } from './lib/auth-client';

// Create a fallback QueryClient for when running standalone
const fallbackQueryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function InventoryControlContent() {
  return (
    <div>
      <div>
        <h1 className='text-3xl font-bold'>Controle de Inventário</h1>
        <p className='text-muted-foreground'>
          Gerencie seus produtos em tempo real
        </p>
      </div>
      <RealtimeDataTable />
    </div>
  );
}

function QueryClientWrapper() {
  try {
    // Try to use existing QueryClient
    useQueryClient();
    return <InventoryControlContent />;
  } catch {
    // No QueryClient available, provide our own
    return (
      <QueryClientProvider client={fallbackQueryClient}>
        <InventoryControlContent />
      </QueryClientProvider>
    );
  }
}

export default function InventoryControlApp() {
  return (
    <AuthProvider authClient={authClient}>
      <QueryClientWrapper />
    </AuthProvider>
  );
}
