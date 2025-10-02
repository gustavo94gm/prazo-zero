import type { ReactNode } from 'react';
import {
  QueryClient,
  QueryClientProvider,
  useQueryClient,
} from '@tanstack/react-query';

const fallbackQueryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

interface QueryProviderProps {
  children: ReactNode;
}

function QueryClientWrapper({ children }: QueryProviderProps) {
  try {
    useQueryClient();
    return <>{children}</>;
  } catch {
    return (
      <QueryClientProvider client={fallbackQueryClient}>
        {children}
      </QueryClientProvider>
    );
  }
}

export function QueryProvider({ children }: QueryProviderProps) {
  return <QueryClientWrapper>{children}</QueryClientWrapper>;
}
