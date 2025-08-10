import * as WebSocket from 'ws';
import { WebSocketMessage, WebSocketSubscription } from '../types/database';

interface ClientConnection {
  ws: WebSocket;
  subscriptions: Set<string>; // "table:event" format
}

export class WebSocketService {
  private clients: Map<string, ClientConnection> = new Map();

  constructor() {
    // Heartbeat para manter conexões vivas
    setInterval(() => {
      this.broadcast({
        type: 'heartbeat',
        data: { timestamp: new Date().toISOString() }
      });
    }, 30000); // 30 segundos
  }

  // Adicionar nova conexão
  addClient(clientId: string, ws: WebSocket): void {
    console.log(`🔌 Nova conexão WebSocket: ${clientId}`);
    
    const client: ClientConnection = {
      ws,
      subscriptions: new Set()
    };

    this.clients.set(clientId, client);

    // Configurar handlers da conexão
    ws.on('message', (message: Buffer) => {
      try {
        const data = JSON.parse(message.toString()) as WebSocketMessage;
        this.handleMessage(clientId, data);
      } catch (error) {
        console.error(`Erro ao processar mensagem WebSocket de ${clientId}:`, error);
        // Send error back to client
        this.sendToClient(clientId, {
          type: 'error',
          data: { message: 'Invalid message format' }
        });
      }
    });

    ws.on('close', (code: number, reason: string) => {
      console.log(`🔌 Conexão WebSocket fechada: ${clientId} (código: ${code}, razão: ${reason})`);
      this.clients.delete(clientId);
    });

    ws.on('error', (error: Error) => {
      console.error(`❌ Erro na conexão WebSocket ${clientId}:`, error.message);
      this.clients.delete(clientId);
    });

    // Configurar ping/pong para detectar conexões mortas
    ws.on('pong', () => {
      // Client is alive, update timestamp if needed
    });

    // Enviar confirmação de conexão
    this.sendToClient(clientId, {
      type: 'connection',
      data: { status: 'connected', clientId, timestamp: new Date().toISOString() }
    });
  }

  // Processar mensagem do cliente
  private handleMessage(clientId: string, message: WebSocketMessage): void {
    const client = this.clients.get(clientId);
    if (!client) return;

    switch (message.type) {
      case 'subscription':
        if (message.data?.subscribe) {
          const subscription = message.data.subscribe as WebSocketSubscription;
          subscription.events.forEach(event => {
            const subscriptionKey = `${subscription.table}:${event}`;
            client.subscriptions.add(subscriptionKey);
            console.log(`📡 Cliente ${clientId} inscrito em: ${subscriptionKey}`);
          });

          this.sendToClient(clientId, {
            type: 'subscription',
            data: { status: 'subscribed', table: subscription.table, events: subscription.events }
          });
        }
        break;

      default:
        console.log(`Mensagem não reconhecida de ${clientId}:`, message.type);
    }
  }

  // Enviar mensagem para cliente específico
  private sendToClient(clientId: string, message: WebSocketMessage): void {
    const client = this.clients.get(clientId);
    if (!client || client.ws.readyState !== WebSocket.OPEN) {
      return;
    }

    try {
      client.ws.send(JSON.stringify(message));
    } catch (error) {
      console.error(`Erro ao enviar mensagem para ${clientId}:`, error);
      this.clients.delete(clientId);
    }
  }

  // Broadcast para todos os clientes
  private broadcast(message: WebSocketMessage): void {
    this.clients.forEach((client, clientId) => {
      this.sendToClient(clientId, message);
    });
  }

  // Notificar mudanças na tabela produtos
  notifyProductChange(event: 'INSERT' | 'UPDATE' | 'DELETE', newData?: any, oldData?: any): void {
    const message: WebSocketMessage = {
      type: 'product_change',
      event,
      table: 'produtos',
      data: newData,
      old_data: oldData
    };

    // Enviar apenas para clientes inscritos neste evento
    this.clients.forEach((client, clientId) => {
      const subscriptionKey = `produtos:${event}`;
      if (client.subscriptions.has(subscriptionKey) || client.subscriptions.has('produtos:*')) {
        this.sendToClient(clientId, message);
      }
    });

    console.log(`📡 Notificação enviada: produtos:${event} para ${this.getSubscribedClientsCount(`produtos:${event}`)} clientes`);
  }

  // Notificar mudanças na tabela produtos_logs
  notifyProductLogChange(event: 'INSERT' | 'UPDATE' | 'DELETE', newData?: any, oldData?: any): void {
    const message: WebSocketMessage = {
      type: 'product_log_change',
      event,
      table: 'produtos_logs',
      data: newData,
      old_data: oldData
    };

    // Enviar apenas para clientes inscritos neste evento
    this.clients.forEach((client, clientId) => {
      const subscriptionKey = `produtos_logs:${event}`;
      if (client.subscriptions.has(subscriptionKey) || client.subscriptions.has('produtos_logs:*')) {
        this.sendToClient(clientId, message);
      }
    });

    console.log(`📡 Notificação enviada: produtos_logs:${event} para ${this.getSubscribedClientsCount(`produtos_logs:${event}`)} clientes`);
  }

  // Contar clientes inscritos em um evento específico
  private getSubscribedClientsCount(subscriptionKey: string): number {
    let count = 0;
    this.clients.forEach(client => {
      if (client.subscriptions.has(subscriptionKey)) {
        count++;
      }
    });
    return count;
  }

  // Obter estatísticas
  getStats(): { totalClients: number; totalSubscriptions: number } {
    let totalSubscriptions = 0;
    this.clients.forEach(client => {
      totalSubscriptions += client.subscriptions.size;
    });

    return {
      totalClients: this.clients.size,
      totalSubscriptions
    };
  }
}
