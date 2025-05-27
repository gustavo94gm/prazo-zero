export interface ProductSearchResult {
  nome_do_produto: string;
  peso_do_produto: number;
  ean: string;
}

export interface CreateProductResponse {
  success: boolean;
  message: string;
  data?: {
    id: number;
    nome_do_produto: string;
  };
  error?: string;
}

export interface ScanResult {
  text: string;
  format: string;
}
