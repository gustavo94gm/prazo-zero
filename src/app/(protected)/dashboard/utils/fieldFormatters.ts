'use client'

/**
 * Mapeia os nomes dos campos da API para nomes estilizados em português
 */
export const fieldNameMapping: Record<string, string> = {
  // Campos de identificação
  id: "ID",
  produto_id: "ID do Produto",
  ean: "Código EAN",
  
  // Nomes e descrições
  nome_do_produto: "Nome do Produto",
  lote_do_produto: "Lote",
  
  // Métricas do produto
  peso_do_produto: "Peso (g)",
  quantidade_em_estoque: "Estoque",
  
  // Datas importantes
  data_de_cadastro: "Data de Cadastro",
  data_de_validade_do_produto: "Validade",
  criado_em: "Registrado em",
  
  // Informações operacionais
  operacao: "Operação",
  dados_antigos: "Dados Anteriores",
  dados_novos: "Novos Dados"
}

/**
 * Traduz um nome de campo da API para um nome estilizado
 * @param fieldName Nome do campo original da API
 * @returns Nome estilizado do campo ou o nome original se não houver correspondência
 */
export function getStylizedFieldName(fieldName: string): string {
  return fieldNameMapping[fieldName] || fieldName
}

/**
 * Traduz o tipo de operação para um texto amigável
 * @param operation Tipo de operação (INSERT, UPDATE, DELETE)
 * @returns Texto estilizado da operação
 */
export function getOperationText(operation: string): string {
  switch (operation.toUpperCase()) {
    case 'INSERT':
      return 'Inserção'
    case 'UPDATE':
      return 'Atualização'
    case 'DELETE':
      return 'Exclusão'
    default:
      return operation
  }
}

/**
 * Define os tipos possíveis para os valores de campos
 */
export type FieldValue = string | number | boolean | null | undefined;

/**
 * Formata o valor de um campo de acordo com seu tipo
 * @param value Valor a ser formatado
 * @param fieldName Nome do campo para determinar a formatação específica
 * @returns Valor formatado como string
 */
export function formatFieldValue(value: FieldValue, fieldName: string): string {
  if (value === null || value === undefined) {
    return '—'
  }

  // Formatação específica baseada no nome do campo
  if (typeof value === 'string' && (
      fieldName.includes('data') || 
      fieldName.includes('criado') || 
      fieldName.includes('validade')
    )) {
    // Assumed to be handled by a date formatting function elsewhere
    return value
  }

  if (fieldName === 'peso_do_produto') {
    return `${value} g`
  }

  return String(value)
}
