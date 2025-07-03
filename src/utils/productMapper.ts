/**
 * Mapeia um produto do esquema do banco de dados para o formato esperado na aplicação
 * fornecendo compatibilidade entre os nomes de campos antigos e novos
 */
interface ProductInfo {
  nome_do_produto?: string;
  peso_do_produto?: number;
  ean?: string;
}

interface DatabaseProduct {
  produtos_info?: ProductInfo;
  produto_ean?: string;
  data_de_validade?: string;
  lote?: string;
  [key: string]: unknown;
}

export function mapProductFromDatabase(product: DatabaseProduct) {
  return {
    ...product,
    // Campos normalizados da tabela produtos_info
    nome_do_produto: product.produtos_info?.nome_do_produto || "",
    peso_do_produto: product.produtos_info?.peso_do_produto || 0,
    ean: product.produtos_info?.ean || product.produto_ean,

    // Campos de compatibilidade para não quebrar o código existente
    data_de_validade_do_produto: product.data_de_validade, // Para componentes que ainda usam nome antigo
    lote_do_produto: product.lote, // Para componentes que ainda usam nome antigo
  };
}
