'use client'

import { createContext, ReactNode, useCallback, useContext, useEffect, useRef, useState } from 'react';

interface WebSocketContextType {
  isConnected: boolean;
  subscribe: (table: string, events: string[], callback: (message: any) => void) => void;
  unsubscribe: (table: string) => void;
  connectionStats: { totalClients: number; totalSubscriptions: number } | null;
}

const WebSocketContext = createContext<WebSocketContextType | null>(null);

const WS_URL = process.env.NEXT_PUBLIC_DATABASE_SERVICE_URL?.replace('http', 'ws') + '/ws' || 'ws://localhost:3002/ws';

export function WebSocketProvider({ children }: { children: ReactNode }) {
  const [socket, setSocket] = useState<WebSocket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [subscriptions, setSubscriptions] = useState<Map<string, (message: any) => void>>(new Map());
  const [connectionStats, setConnectionStats] = useState<{ totalClients: number; totalSubscriptions: number } | null>(null);
  
  // Use ref to store the current socket to avoid stale closures
  const socketRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    let ws: WebSocket | null = null;
    let reconnectTimeout: NodeJS.Timeout;

    const connect = () => {
      try {
        ws = new WebSocket(WS_URL);

        ws.onopen = () => {
          console.log('🔌 WebSocket conectado');
          setIsConnected(true);
          setSocket(ws);
          socketRef.current = ws;

          // Re-inscrever em todas as subscriptions ativas
          setSubscriptions(currentSubs => {
            currentSubs.forEach((callback, key) => {
              const [table, ...events] = key.split(':');
              if (ws && ws.readyState === WebSocket.OPEN) {
                ws.send(JSON.stringify({
                  type: 'subscription',
                  data: {
                    subscribe: {
                      table,
                      events: events
                    }
                  }
                }));
              }
            });
            return currentSubs;
          });
        };

        ws.onmessage = (event) => {
          try {
            const message = JSON.parse(event.data);

            // Processar diferentes tipos de mensagem
            switch (message.type) {
              case 'product_change':
                const productKey = `produtos:${message.event}`;
                const productCallback = subscriptions.get(productKey);
                if (productCallback) {
                  productCallback(message);
                }
                break;

              case 'product_log_change':
                const logKey = `produtos_logs:${message.event}`;
                const logCallback = subscriptions.get(logKey);
                if (logCallback) {
                  logCallback(message);
                }
                break;

              case 'subscription':
                console.log('📡 Subscription confirmada:', message.data);
                break;

              case 'heartbeat':
                // Manter conexão viva
                break;

              default:
                console.log('Mensagem WebSocket não reconhecida:', message);
            }
          } catch (error) {
            console.error('Erro ao processar mensagem WebSocket:', error);
          }
        };

        ws.onclose = () => {
          console.log('🔌 WebSocket desconectado');
          setIsConnected(false);
          setSocket(null);
          socketRef.current = null;

          // Tentar reconectar após 3 segundos
          reconnectTimeout = setTimeout(() => {
            console.log('🔄 Tentando reconectar...');
            connect();
          }, 3000);
        };

        ws.onerror = (error) => {
          console.error('❌ Erro no WebSocket:', error);
          setIsConnected(false);
        };

      } catch (error) {
        console.error('Erro ao conectar WebSocket:', error);
        
        // Tentar reconectar
        reconnectTimeout = setTimeout(() => {
          connect();
        }, 3000);
      }
    };

    connect();

    // Buscar estatísticas de conexão periodicamente
    const statsInterval = setInterval(async () => {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_DATABASE_SERVICE_URL || 'http://localhost:3002'}/api/websocket/stats`);
        if (response.ok) {
          const { data } = await response.json();
          setConnectionStats(data);
        }
      } catch (error) {
        // Silenciar erro de stats
      }
    }, 30000); // 30 segundos

    return () => {
      clearTimeout(reconnectTimeout);
      clearInterval(statsInterval);
      if (ws) {
        ws.close();
      }
    };
  }, []); // Dependências vazias - conectar apenas uma vez

  const subscribe = useCallback((table: string, events: string[], callback: (message: any) => void) => {
    events.forEach(event => {
      const key = `${table}:${event}`;
      setSubscriptions(prev => new Map(prev.set(key, callback)));

      // Enviar subscription se conectado
      if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
        socketRef.current.send(JSON.stringify({
          type: 'subscription',
          data: {
            subscribe: {
              table,
              events: [event]
            }
          }
        }));
      }
    });
  }, []);

  const unsubscribe = useCallback((table: string) => {
    setSubscriptions(prev => {
      const newMap = new Map(prev);
      // Remover todas as subscriptions da tabela
      for (const [key] of newMap) {
        if (key.startsWith(`${table}:`)) {
          newMap.delete(key);
        }
      }
      return newMap;
    });
  }, []);

  const value: WebSocketContextType = {
    isConnected,
    subscribe,
    unsubscribe,
    connectionStats
  };

  return (
    <WebSocketContext.Provider value={value}>
      {children}
    </WebSocketContext.Provider>
  );
}

export function useWebSocket() {
  const context = useContext(WebSocketContext);
  if (!context) {
    throw new Error('useWebSocket deve ser usado dentro de WebSocketProvider');
  }
  return context;
}
