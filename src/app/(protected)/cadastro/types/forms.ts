export interface ProductSearchResult {
  nome_do_produto: string;
  peso_do_produto: number;
  ean: string;
}

export interface ProductInfo {
  ean: string;
  nome_do_produto: string;
  peso_do_produto: number;
  created_at?: string;
  updated_at?: string;
}

export interface CreateProductResponse {
  success: boolean;
  message: string;
  data?: {
    id: number;
    produto_ean: string;
    lote_do_produto: string;
    nome_do_produto: string;
    quantidade_em_estoque: number;
  };
  error?: string;
}

export interface ScanResult {
  text: string;
  format: string;
}
