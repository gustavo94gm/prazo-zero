export interface Product {
  id: number;
  mercado_id: number;
  produto_ean: string;
  data_de_validade: string; // Alterado conforme o schema
  data_de_validade_do_produto?: string;
  lote: string; // Alterado conforme o schema
  lote_do_produto?: string;
  quantidade_em_estoque: number;
  data_de_cadastro: string;
  produtos_info?: {
    ean: string;
    nome_do_produto: string;
    peso_do_produto: number;
  };
  nome_do_produto?: string;
  peso_do_produto?: number;
  ean?: string;
}
