import { z } from 'zod';

// Schema para Produto
export const ProductSchema = z.object({
  id: z.number().optional(),
  data_de_validade: z.string(),
  lote: z.string(),
  quantidade_em_estoque: z.number(),
  data_de_cadastro: z.string().optional(),
  mercado_id: z.number(),
  produto_ean: z.string(),
});

export const ProductInfoSchema = z.object({
  ean: z.string(),
  nome_do_produto: z.string(),
  peso_do_produto: z.number(),
});

export const ProductWithInfoSchema = ProductSchema.extend({
  nome_do_produto: z.string(),
  ean: z.string(),
  peso_do_produto: z.number(),
});

export const ProductLogSchema = z.object({
  id: z.number().optional(),
  produto_id: z.number(),
  acao: z.enum(['INSERT', 'UPDATE', 'DELETE']),
  dados_anteriores: z.record(z.any()).nullable().optional(),
  dados_novos: z.record(z.any()).nullable().optional(),
  timestamp: z.string().optional(),
  usuario_id: z.string().optional(),
});

// Types exportados
export type Product = z.infer<typeof ProductSchema>;
export type ProductInfo = z.infer<typeof ProductInfoSchema>;
export type ProductWithInfo = z.infer<typeof ProductWithInfoSchema>;
export type ProductLog = z.infer<typeof ProductLogSchema>;

// Schema para criação de produto
export const CreateProductSchema = z.object({
  data_de_validade: z.string(),
  lote: z.string(),
  quantidade_em_estoque: z.number().min(0),
  mercado_id: z.number(),
  produto_ean: z.string(),
});

export type CreateProductInput = z.infer<typeof CreateProductSchema>;

// Schema para atualização de produto
export const UpdateProductSchema = CreateProductSchema.partial();
export type UpdateProductInput = z.infer<typeof UpdateProductSchema>;

// WebSocket message types
export interface WebSocketMessage {
  type: 'product_change' | 'product_log_change' | 'heartbeat' | 'subscription' | 'connection' | 'error';
  event?: 'INSERT' | 'UPDATE' | 'DELETE';
  table?: 'produtos' | 'produtos_logs';
  data?: any;
  old_data?: any;
}

export interface WebSocketSubscription {
  table: 'produtos' | 'produtos_logs';
  events: ('INSERT' | 'UPDATE' | 'DELETE')[];
}
