export interface Product {
  id: number;
  produto_ean: string;
  data_de_validade_do_produto: string;
  lote_do_produto: string;
  quantidade_em_estoque: number;
  data_de_cadastro: string;
  mercado_reference?: number;
  produtos_info?: {
    ean: string;
    nome_do_produto: string;
    peso_do_produto: number;
  };
  nome_do_produto?: string;
  peso_do_produto?: number;
  ean?: string;
}
