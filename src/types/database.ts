// Types for database service API responses

export interface ProductData {
  id: number;
  produto_ean: string;
  mercado_id: number;
  data_de_validade: string;
  lote: string;
  quantidade_em_estoque: number;
  nome_do_produto?: string;
  peso_do_produto?: string;
  ean?: string;
}

export interface ProductInfoData {
  ean: string;
  nome_do_produto: string;
  peso_do_produto: string;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  count?: number;
}
