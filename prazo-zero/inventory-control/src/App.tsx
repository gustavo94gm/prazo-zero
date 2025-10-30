import { InventoryPage } from '@/features/inventory/components';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '@prazo-zero/auth-sdk';
import { authClient } from '@/lib/auth-client';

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
    <div className='p-5'>
      <InventoryPage />
    </div>
  );
}

function QueryClientWrapper() {
  return (
    <QueryClientProvider client={fallbackQueryClient}>
      <InventoryControlContent />
    </QueryClientProvider>
  );
}

export default function InventoryControlApp() {
  return (
    <AuthProvider authClient={authClient}>
      <QueryClientWrapper />
    </AuthProvider>
  );
}
