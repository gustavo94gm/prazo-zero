import { InventoryPage } from '@/features/inventory/components';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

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
  return <QueryClientWrapper />;
}
