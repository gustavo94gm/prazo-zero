'use client'

import { useEffect } from 'react';
import { useWebSocket } from './WebSocketProvider';
import { useProductStore } from '@/store/useProductStore';
import toast from 'react-hot-toast';

export default function RealtimeProvider({ children }: { children: React.ReactNode }) {
  const { isConnected, subscribe, unsubscribe } = useWebSocket();
  const { refreshProducts } = useProductStore();

  useEffect(() => {
    if (!isConnected) return;

    console.log('🔄 Inicializando subscriptions de produtos...');

    // Subscrever em mudanças de produtos
    subscribe('produtos', ['INSERT', 'UPDATE', 'DELETE'], (message) => {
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
    });

    // Subscrever em logs de produtos (opcional)
    subscribe('produtos_logs', ['INSERT'], (message) => {
      console.log('📝 Log de produto criado:', message);
      // Aqui você pode implementar lógica específica para logs se necessário
    });

    // Cleanup na desmontagem
    return () => {
      unsubscribe('produtos');
      unsubscribe('produtos_logs');
    };
  }, [isConnected]); // Removido subscribe, unsubscribe, refreshProducts das dependências

  return <>{children}</>;
}
