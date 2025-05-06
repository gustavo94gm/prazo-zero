"use client";

/**
 * Tipo que define as operações possíveis nos logs
 */
export type LogOperationType = "INSERT" | "UPDATE" | "DELETE";

/**
 * Interface que define a estrutura dos dados de log de produto
 */
export interface ProductLogData {
  id?: number;
  nome_do_produto?: string;
  data_de_validade_do_produto?: string;
  lote_do_produto?: string;
  quantidade_em_estoque?: number;
  ean?: string;
  peso_do_produto?: number;
  data_de_cadastro?: string;
  mercado_reference?: number;
  [key: string]: unknown; // Para campos adicionais que podem existir
}

/**
 * Interface que define a estrutura de um log de produto
 */
export interface ProductLog {
  id: number;
  produto_id: number;
  mercado_reference: number;
  operacao: string; // Ajustado para string para compatibilidade com a API
  criado_em: string;
  dados_antigos: ProductLogData | null;
  dados_novos: ProductLogData | null;
}

/**
 * Interface que define o par de valores alterados
 */
export interface ProductLogChange {
  field: string;
  displayName: string;
  old: unknown;
  new: unknown;
}
