'use client'

import { createContext, ReactNode, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type { BaseWebSocketMessage } from '@/types/websocket';

interface WebSocketContextType {
  isConnected: boolean;
  subscribe: (table: string, events: string[], callback: (message: BaseWebSocketMessage) => void) => void;
  unsubscribe: (table: string) => void;
  connectionStats: { totalClients: number; totalSubscriptions: number } | null;
}

const WebSocketContext = createContext<WebSocketContextType | null>(null);

const WS_URL = process.env.NEXT_PUBLIC_DATABASE_SERVICE_URL?.replace('http', 'ws') + '/ws' || 'ws://localhost:3002/ws';

export function WebSocketProvider({ children }: { children: ReactNode }) {
  const [isConnected, setIsConnected] = useState(false);
  const [connectionStats, setConnectionStats] = useState<{ totalClients: number; totalSubscriptions: number } | null>(null);
  
  // Use refs to store state to avoid dependency issues
  const socketRef = useRef<WebSocket | null>(null);
  const subscriptionsRef = useRef<Map<string, (message: BaseWebSocketMessage) => void>>(new Map());
  const reconnectAttemptsRef = useRef(0);
  const maxReconnectAttempts = 10;

  // Exponential backoff calculation
  const getReconnectDelay = (attempts: number): number => {
    const baseDelay = 1000; // 1 second
    const maxDelay = 30000; // 30 seconds
    const delay = Math.min(baseDelay * Math.pow(2, attempts), maxDelay);
    return delay + Math.random() * 1000; // Add jitter
  };

  useEffect(() => {
    let ws: WebSocket | null = null;
    let reconnectTimeout: NodeJS.Timeout;

    const connect = () => {
      // Prevent connection if max attempts reached
      if (reconnectAttemptsRef.current >= maxReconnectAttempts) {
        console.error('🚫 Max reconnection attempts reached. Stopping reconnection.');
        return;
      }

      try {
        console.log(`🔄 Tentativa de conexão ${reconnectAttemptsRef.current + 1}/${maxReconnectAttempts}`);
        ws = new WebSocket(WS_URL);

        ws.onopen = () => {
          console.log('🔌 WebSocket conectado');
          setIsConnected(true);
          socketRef.current = ws;
          reconnectAttemptsRef.current = 0; // Reset attempts on successful connection

          // Re-inscrever em todas as subscriptions ativas
          subscriptionsRef.current.forEach((callback, key) => {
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
        };

        ws.onmessage = (event) => {
          try {
            const message: BaseWebSocketMessage = JSON.parse(event.data);

            // Processar diferentes tipos de mensagem
            switch (message.type) {
              case 'product_change':
                const productKey = `produtos:${message.event}`;
                const productCallback = subscriptionsRef.current.get(productKey);
                if (productCallback) {
                  productCallback(message);
                }
                break;

              case 'product_log_change':
                const logKey = `produtos_logs:${message.event}`;
                const logCallback = subscriptionsRef.current.get(logKey);
                if (logCallback) {
                  logCallback(message);
                }
                break;

              case 'connection':
                console.log('🔌 Confirmação de conexão:', message.data);
                break;

              case 'subscription':
                console.log('📡 Subscription confirmada:', message.data);
                break;

              case 'heartbeat':
                // Manter conexão viva
                console.log('💓 Heartbeat recebido');
                break;

              case 'error':
                console.error('❌ Erro WebSocket do servidor:', message.data);
                break;

              default:
                console.log('Mensagem WebSocket não reconhecida:', message);
            }
          } catch (error) {
            console.error('Erro ao processar mensagem WebSocket:', error);
          }
        };

        ws.onclose = (event) => {
          console.log(`🔌 WebSocket desconectado (código: ${event.code})`);
          setIsConnected(false);
          socketRef.current = null;

          // Only attempt reconnect if not manually closed
          if (event.code !== 1000 && reconnectAttemptsRef.current < maxReconnectAttempts) {
            const delay = getReconnectDelay(reconnectAttemptsRef.current);
            console.log(`🔄 Tentando reconectar em ${delay}ms (tentativa ${reconnectAttemptsRef.current + 1})`);
            
            reconnectAttemptsRef.current++;
            reconnectTimeout = setTimeout(() => {
              connect();
            }, delay);
          }
        };

        ws.onerror = (error) => {
          console.error('❌ Erro no WebSocket:', error);
          setIsConnected(false);
        };

      } catch (error) {
        console.error('Erro ao conectar WebSocket:', error);
        
        // Increase attempt counter and retry with backoff
        if (reconnectAttemptsRef.current < maxReconnectAttempts) {
          const delay = getReconnectDelay(reconnectAttemptsRef.current);
          reconnectAttemptsRef.current++;
          
          reconnectTimeout = setTimeout(() => {
            connect();
          }, delay);
        }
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
      } catch {
        // Silenciar erro de stats
      }
    }, 30000); // 30 segundos

    return () => {
      clearTimeout(reconnectTimeout);
      clearInterval(statsInterval);
      if (ws && ws.readyState === WebSocket.OPEN) {
        ws.close(1000, 'Component unmounting'); // Normal closure
      }
    };
  }, []); // Remove subscriptions dependency

  const subscribe = useCallback((table: string, events: string[], callback: (message: BaseWebSocketMessage) => void) => {
    events.forEach(event => {
      const key = `${table}:${event}`;
      subscriptionsRef.current.set(key, callback);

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
    // Remover todas as subscriptions da tabela
    for (const [key] of subscriptionsRef.current) {
      if (key.startsWith(`${table}:`)) {
        subscriptionsRef.current.delete(key);
      }
    }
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
