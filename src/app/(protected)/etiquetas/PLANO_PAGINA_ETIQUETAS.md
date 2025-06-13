# Plano de Implementação - Página de Geração de Etiquetas

## Análise da Base Atual

### Estrutura Identificada

- **Framework**: Next.js 15 com App Router e TypeScript
- **Banco de Dados**: Supabase (PostgreSQL)
- **Estado Global**: Zustand Store (`useProductStore`)
- **UI**: Shadcn/ui components com Tailwind CSS
- **Gerenciador de Pacotes**: pnpm
- **Biblioteca de Códigos de Barras**: JsBarcode

### Tabelas do Banco de Dados

Baseado na análise do código:

- **`produtos`**: Tabela principal com dados do produto

  - `id`: number
  - `produto_ean`: string (EAN do produto)
  - `data_de_validade_do_produto`: string
  - `lote_do_produto`: string
  - `quantidade_em_estoque`: number
  - `data_de_cadastro`: string
  - `mercado_reference`: number (opcional)

- **`produtos_info`**: Tabela com informações complementares
  - `ean`: string
  - `nome_do_produto`: string
  - `peso_do_produto`: number

### Sistema de Etiquetas Atual

- Localizado em: `src/app/(protected)/cadastro/components/LabelPrinter.tsx`
- Funcionalidade: Gera etiquetas após cadastro de produto
- Layout: 5 etiquetas por linha, formato A4
- Conteúdo da etiqueta:
  - Website: "prazozero.com.br"
  - Código de barras (usando o lote do produto)
  - Texto do lote

## Objetivos da Nova Página

### Funcionalidades Principais

1. **Listagem de Produtos**: Mostrar todos os produtos do estoque
2. **Botão Individual**: Gerar etiquetas para um produto específico
3. **Seleção Múltipla**: Gerar etiquetas para vários produtos simultaneamente
4. **Quantidade Baseada no Estoque**: Usar `quantidade_em_estoque` como base para número de etiquetas
5. **Filtros e Busca**: Facilitar localização de produtos
6. **Status Visual**: Mostrar status dos produtos (normal, próximo ao vencimento, vencido)

## Tecnologias e Bibliotecas a Utilizar

### Dependências Já Disponíveis

- **JsBarcode**: Para geração de códigos de barras
- **Shadcn/ui**: Componentes de interface
- **Zustand**: Gerenciamento de estado
- **Supabase**: Banco de dados e realtime
- **React Hook Form**: Para formulários
- **Tailwind CSS**: Estilização

### Componentes Shadcn/ui Necessários

- `Table`: Para listagem de produtos
- `Button`: Botões de ação
- `Checkbox`: Para seleção múltipla
- `Dialog`: Modal de configurações
- `Input`: Campos de busca
- `Select`: Filtros
- `Badge`: Status dos produtos
- `Card`: Layout das informações

## Estrutura de Arquivos Proposta

```
src/app/(protected)/etiquetas/
├── page.tsx                    # Página principal
├── components/
│   ├── ProductsTable.tsx       # Tabela de produtos
│   ├── LabelGenerator.tsx      # Componente reutilizado do cadastro
│   ├── BulkLabelDialog.tsx     # Modal para geração em lote
│   └── ProductFilters.tsx      # Filtros e busca
├── hooks/
│   ├── useProductSelection.ts  # Hook para seleção múltipla
│   └── useLabelGeneration.ts   # Hook para geração de etiquetas
└── types/
    └── label.ts               # Tipos específicos para etiquetas
```

## Implementação Detalhada

### 1. Página Principal (`page.tsx`)

**Responsabilidades:**

- Layout principal da página
- Integração dos componentes
- Gerenciamento do estado da página

**Características:**

- Server Component para SEO otimizado
- Carregamento inicial dos produtos
- Layout responsivo

### 2. Tabela de Produtos (`ProductsTable.tsx`)

**Funcionalidades:**

- Listagem de todos os produtos
- Colunas: Nome, EAN, Lote, Estoque, Validade, Status, Ações
- Seleção individual e múltipla via checkbox
- Ordenação por colunas
- Paginação para performance

**Botões por linha:**

- "Gerar Etiquetas" (quantidade = estoque atual)
- Checkbox para seleção múltipla

### 3. Filtros e Busca (`ProductFilters.tsx`)

**Filtros disponíveis:**

- Busca por nome do produto
- Filtro por status (normal, próximo ao vencimento, vencido)
- Filtro por faixa de estoque
- Ordenação por data de cadastro, validade, estoque

### 4. Geração de Etiquetas (`LabelGenerator.tsx`)

**Abordagem:**

- Reutilizar e refatorar `LabelPrinter.tsx` existente
- Tornar mais flexível para receber múltiplos produtos
- Manter o mesmo layout de impressão (5 por linha)

**Melhorias:**

- Suporte a múltiplos produtos
- Preview antes da impressão
- Opção de ajustar quantidade por produto

### 5. Modal de Geração em Lote (`BulkLabelDialog.tsx`)

**Funcionalidades:**

- Lista dos produtos selecionados
- Ajuste individual de quantidade por produto
- Preview do total de etiquetas
- Botão para gerar todas as etiquetas

## Hooks Customizados

### 1. `useProductSelection.ts`

```typescript
interface UseProductSelectionReturn {
  selectedProducts: number[];
  toggleProduct: (productId: number) => void;
  toggleAll: () => void;
  clearSelection: () => void;
  isSelected: (productId: number) => boolean;
  isAllSelected: boolean;
  selectedCount: number;
}
```

### 2. `useLabelGeneration.ts`

```typescript
interface UseLabelGenerationReturn {
  generateLabels: (products: ProductWithQuantity[]) => void;
  isGenerating: boolean;
  error: string | null;
}
```

## Considerações Técnicas

### Performance

1. **Paginação**: Implementar paginação server-side para grandes volumes
2. **Virtualização**: Considerar virtualização da tabela se necessário
3. **Debounce**: Na busca para evitar muitas consultas
4. **Memoização**: Usar React.memo nos componentes da tabela

### UX/UI

1. **Loading States**: Indicadores de carregamento em todas as operações
2. **Estados Vazios**: Mensagens quando não há produtos
3. **Feedback Visual**: Toast notifications para ações
4. **Responsividade**: Adaptação para mobile/tablet
5. **Acessibilidade**: Suporte a teclado e screen readers

### Segurança

1. **Validação**: Validar dados antes da geração
2. **Sanitização**: Limpar inputs de busca
3. **Rate Limiting**: Evitar geração excessiva de etiquetas

## Melhorias Propostas no Sistema de Etiquetas

### 1. Configurações Avançadas

- Tamanho personalizado de etiquetas
- Layouts diferentes (2x4, 3x8, etc.)
- Campos adicionais (preço, data de validade)

### 2. Templates de Etiquetas

- Logo personalizado
- Cores configuráveis

### 3. Histórico de Impressões

- Log de etiquetas geradas
- Controle de reimpressões
- Estatísticas de uso

## Cronograma de Implementação

### Fase 1: Estrutura Base

1. Criar estrutura de pastas
2. Implementar página principal
3. Criar tabela básica de produtos
4. Implementar filtros simples

### Fase 2: Funcionalidades Core

1. Implementar seleção múltipla
2. Refatorar componente de etiquetas
3. Criar modal de geração em lote
4. Integrar com store existente

### Fase 3: Melhorias e Polish

1. Adicionar loading states
2. Implementar feedback visual
3. Otimizar performance
4. Testes de usabilidade

### Fase 4: Testes e Refinamentos

1. Testes de integração
2. Correção de bugs
3. Validação com usuário final
4. Documentação

## Pontos de Atenção

### 1. Compatibilidade

- Manter compatibilidade com sistema atual de etiquetas
- Não quebrar funcionalidade existente do cadastro
- Reutilizar componentes quando possível

### 2. Performance do Banco

- Otimizar queries para grandes volumes
- Implementar indices adequados
- Considerar cache para dados frequentes

### 3. Experiência do Usuário

- Processo intuitivo de seleção
- Preview antes da impressão
- Feedback claro sobre ações realizadas

### 4. Escalabilidade

- Código preparado para novas funcionalidades
- Componentes reutilizáveis
- Hooks bem estruturados
