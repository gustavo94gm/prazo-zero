export interface Product {
  id: number;
  mercado_id: number;
  produto_ean: string;
  data_de_validade: string;
  data_de_validade_do_produto?: string; // Keep for compatibility
  lote: string;
  lote_do_produto?: string; // Keep for compatibility
  quantidade_em_estoque: number;
  data_de_cadastro: string;
  produtos_info?: {
    ean: string;
    nome_do_produto: string;
    peso_do_produto: number;
  };
  nome_do_produto: string; // API now returns this directly
  peso: number; // API returns 'peso', not 'peso_do_produto'
  peso_do_produto?: number; // Keep for compatibility
  ean?: string; // Map from produto_ean
  info_created_at?: string;
  info_updated_at?: string;
}

export interface ProductPaginatedData {
  products: Product[];
  total: number;
  page: number;
  limit: number;
}

export interface ProductApiResponse {
  success: boolean;
  data?: Product[] | Product | ProductPaginatedData;
  error?: string;
}
