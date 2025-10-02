import { AuthProvider, QueryProvider } from '@/app/providers';
import { InventoryPage } from '@/features/inventory/components/InventoryPage';

export default function App() {
  return (
    <AuthProvider>
      <QueryProvider>
        <InventoryPage />
      </QueryProvider>
    </AuthProvider>
  );
}
