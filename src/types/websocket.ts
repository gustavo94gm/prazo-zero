// Shared WebSocket types for real-time communication

export interface BaseWebSocketMessage {
  type: 'product_change' | 'product_log_change' | 'subscription' | 'heartbeat' | 'connection' | 'error';
  event?: 'INSERT' | 'UPDATE' | 'DELETE';
  data?: Record<string, unknown> | null;
  old_data?: Record<string, unknown> | null;
  [key: string]: unknown;
}

export interface ProductChangeWebSocketMessage extends BaseWebSocketMessage {
  type: 'product_change';
  event: 'INSERT' | 'UPDATE' | 'DELETE';
  data?: ProductChangeData | null;
  old_data?: ProductChangeData | null;
}

export interface ProductLogWebSocketMessage extends BaseWebSocketMessage {
  type: 'product_log_change';
  event: 'INSERT' | 'UPDATE' | 'DELETE';
  data?: ProductLogData | null;
  old_data?: ProductLogData | null;
}

export interface ProductChangeData {
  id: number;
  produto_ean: string;
  mercado_id: number;
  data_de_validade: string;
  lote: string;
  quantidade_em_estoque: number;
  data_de_cadastro: string;
  [key: string]: unknown;
}

export interface ProductLogData {
  id: number;
  produto_id: number;
  mercado_reference: number;
  operacao: string;
  criado_em: string;
  dados_antigos: Record<string, unknown> | null;
  dados_novos: Record<string, unknown> | null;
  [key: string]: unknown;
}
