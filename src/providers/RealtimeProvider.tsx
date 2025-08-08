'use client'

import { useEffect, useCallback } from 'react';
import { useWebSocket } from './WebSocketProvider';
import { useProductStore } from '@/store/useProductStore';
import toast from 'react-hot-toast';

export default function RealtimeProvider({ children }: { children: React.ReactNode }) {
  const { isConnected, subscribe, unsubscribe } = useWebSocket();
  const refreshProducts = useProductStore((state) => state.refreshProducts);

  // Stable callback to prevent useEffect from re-running
  const handleProductChange = useCallback((message: any) => {
    console.log('📦 Mudança em produto recebida:', message);

    switch (message.event) {
      case 'INSERT':
        toast.success(`Novo produto adicionado: ${message.data?.nome_do_produto || 'Produto'}`);
        break;
      case 'UPDATE':
        toast.success(`Produto atualizado: ${message.data?.nome_do_produto || 'Produto'}`);
        break;
      case 'DELETE':
        toast.success('Produto removido com sucesso');
        break;
    }

    // Recarregar produtos após qualquer mudança
    refreshProducts();
  }, [refreshProducts]);

  const handleLogChange = useCallback((message: any) => {
    console.log('📝 Log de produto criado:', message);
    // Aqui você pode implementar lógica específica para logs se necessário
  }, []);

  useEffect(() => {
    if (!isConnected) return;

    console.log('🔄 Inicializando subscriptions de produtos...');

    // Subscrever em mudanças de produtos
    subscribe('produtos', ['INSERT', 'UPDATE', 'DELETE'], handleProductChange);

    // Subscrever em logs de produtos (opcional)
    subscribe('produtos_logs', ['INSERT'], handleLogChange);

    // Cleanup na desmontagem
    return () => {
      unsubscribe('produtos');
      unsubscribe('produtos_logs');
    };
  }, [isConnected, subscribe, unsubscribe, handleProductChange, handleLogChange]);

  return <>{children}</>;
}
