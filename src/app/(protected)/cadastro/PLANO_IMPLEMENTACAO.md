# Plano de Implementação - Sistema de Cadastro de Produtos

## Visão Geral

Implementar um sistema completo de cadastro de produtos com integração ao Supabase, incluindo busca por EAN existente e escaneamento de código de barras via câmera.

## Estrutura de Dados

### Tabela `produtos_info` (Supabase) - Nova Tabela de Informações Básicas

ean
text (PK)
string

nome_do_produto
text
string

peso_do_produto
double precision
number

created_at
timestamp with time zone
string

updated_at
timestamp with time zone
string

### Tabela `produtos` (Supabase) - Modificada

produto_ean
text (FK -> produtos_info.ean)
string

mercado_reference
integer
number

data_de_cadastro
timestamp with time zone
string

data_de_validade_do_produto
date
string

lote_do_produto
text
string

quantidade_em_estoque
double precision
number

### Tabela `mercados` (Supabase)

nome_cliente
text
string

reference
integer
number

created_at
timestamp with time zone
string

### Tabela `produtos_logs` (Supabase)

id
bigint
number

produto_id
bigint
number

operacao
text
string

dados_antigos
jsonb
json

dados_novos
jsonb
json

criado_em
timestamp with time zone
string

mercado_reference
integer
number

## Funcionalidades Principais

### 1. Formulário Controlado por Estado

- **Estado inicial:** Todos os campos desabilitados exceto EAN
- **Campos obrigatórios após habilitar:**

  - Nome do produto (text) - preenchido automaticamente se encontrado
  - Data de validade (date)
  - Lote do produto (text)
  - Quantidade em estoque (number)
  - EAN (text com validação) - sempre habilitado
  - Peso do produto (number) - preenchido automaticamente se encontrado

- **Validações:**
  - EAN: 13 dígitos numéricos
  - Data de validade: não pode ser anterior à data atual
  - Quantidade e peso: números positivos
  - Nome e lote: obrigatórios

### 2. Componente Unificado de EAN/Scanner

- **Funcionalidade:** Um único componente que integra busca por EAN e escaneamento
- **Opções de Input:**
  - Campo de texto para digitação manual do EAN
  - Botão para abrir scanner de código de barras
- **Comportamento:** Ambas as opções preenchem o mesmo campo EAN
- **Implementação:** Componente `EANInput` que unifica as funcionalidades

### 3. Controle de Estado do Formulário

- **Estado Inicial:** Formulário de cadastro desabilitado
- **Habilitação:** Apenas após inserção de EAN (digitado ou escaneado)
- **Fluxo de Estados:**
  1. **Aguardando EAN:** Campos desabilitados
  2. **Buscando produto:** Loading state
  3. **Produto encontrado:** Campos preenchidos e editáveis
  4. **Produto não encontrado:** Campos vazios e editáveis para cadastro manual

## Dependências Necessárias

### Pacotes a Instalar

```bash
pnpm add @zxing/library @zxing/browser
pnpm add react-webcam
```

### Bibliotecas Já Disponíveis

- `react-hook-form` ✅
- `zod` ✅
- `@supabase/supabase-js` ✅
- `@radix-ui/react-*` components ✅

## Estrutura de Arquivos

```
src/app/(protected)/cadastro/
├── page.tsx                          # Página principal
├── components/
│   ├── ProductForm.tsx               # Formulário controlado por estado
│   ├── EANInput.tsx                  # Componente unificado EAN/Scanner
│   └── FormActions.tsx               # Botões de ação
├── actions/
│   ├── createProduct.ts              # Server Action para criar produto
│   ├── searchProductByEAN.ts         # Server Action para buscar por EAN
│   └── validateEAN.ts                # Validação de EAN
├── hooks/
│   ├── useProductForm.ts             # Hook do formulário com controle de estado
│   ├── useBarcodeScanner.ts          # Hook do scanner
│   └── useProductSearch.ts           # Hook de busca
├── types/
│   └── forms.ts                      # Tipos específicos do formulário
└── utils/
    ├── eanValidator.ts               # Validador de EAN
    └── productFormSchema.ts          # Schema Zod
```

## Implementação Detalhada

### Etapa 1: Server Actions

1. **createProduct.ts**

   - Validar dados com Zod
   - Verificar `mercado_reference` para autorização
   - Inserir produto no Supabase
   - Retornar resultado com toast de sucesso/erro

2. **searchProductByEAN.ts**
   - Buscar produto existente por EAN
   - Retornar dados básicos (nome, peso)
   - Cache com React Query para performance

### Etapa 2: Componentes UI

1. **ProductForm.tsx**

   - Usar `react-hook-form` com validação Zod
   - Campos responsivos com Radix UI
   - **Controle de estado:** campos desabilitados até EAN ser fornecido
   - Loading states e feedback visual
   - Habilitação condicional baseada na busca por EAN

2. **EANInput.tsx**
   - Unifica busca por EAN e scanner em um componente
   - Input de texto com validação em tempo real
   - Botão integrado para abrir scanner
   - Estados visuais para diferentes resultados da busca
   - Feedback imediato sobre produto encontrado/não encontrado

### Etapa 3: Validações e Schemas

1. **Validação de EAN:**

   - Formato: 13 dígitos
   - Algoritmo de verificação do dígito
   - Validação em tempo real

2. **Schema Zod:**
   ```typescript
   const productSchema = z.object({
     nome_do_produto: z.string().min(1, "Nome é obrigatório"),
     data_de_validade_do_produto: z
       .string()
       .refine((date) => new Date(date) > new Date(), "Data deve ser futura"),
     lote_do_produto: z.string().min(1, "Lote é obrigatório"),
     quantidade_em_estoque: z.number().positive("Quantidade deve ser positiva"),
     ean: z.string().regex(/^\d{13}$/, "EAN deve ter 13 dígitos"),
     peso_do_produto: z.number().positive("Peso deve ser positivo"),
   });
   ```

### Etapa 4: Estados e Hooks

1. **useProductForm.ts**

   - Gerenciar estado do formulário e habilitação de campos
   - Integrar com Server Actions
   - Estados de loading e erro
   - **Controle de estado:** `isFormEnabled` baseado na presença de EAN
   - Lógica para preenchimento automático vs. manual

2. **useBarcodeScanner.ts**

   - Controlar estado da câmera
   - Processar resultado do scan
   - Integrar com EANInput

3. **useEANState.ts** (novo)
   - Gerenciar estado unificado do EAN
   - Controlar habilitação do formulário
   - Integrar busca automática

### Etapa 5: UX/UI Design

1. **Layout Responsivo:**

   - Mobile-first design
   - Grid system para campos
   - Botões de ação prominentes

2. **Estados Visuais:**
   - Loading spinners
   - Success/error toasts
   - Validação em tempo real
   - Feedback visual para scan

## Fluxo de Usuário

### Cenário 1: Busca por EAN com Produto Existente

1. Usuário acessa página de cadastro
2. Formulário aparece desabilitado
3. Usuário digita EAN ou usa scanner
4. Sistema busca produto automaticamente
5. Se encontrado: campos preenchidos e habilitados para edição
6. Usuário completa campos restantes
7. Submete formulário
8. Validação e salvamento no Supabase
9. Feedback de sucesso/erro

### Cenário 2: EAN Novo (Produto Não Existe)

1. Usuário acessa página de cadastro
2. Formulário aparece desabilitado
3. Usuário digita EAN ou usa scanner
4. Sistema busca produto e não encontra
5. Campos são habilitados vazios para cadastro manual
6. Usuário preenche todos os campos
7. Submete formulário com novo produto
8. Validação e salvamento no Supabase
9. Feedback de sucesso/erro

### Cenário 3: Escaneamento de Código

1. Usuário clica no botão de scanner dentro do campo EAN
2. Modal abre com câmera
3. Usuário posiciona código na câmera
4. Sistema lê EAN automaticamente e fecha modal
5. EAN é inserido no campo
6. Fluxo continua como cenário 1 ou 2

## Considerações Técnicas

### Performance

- Debounce na busca por EAN (300ms)
- React Query para cache de buscas
- Lazy loading do componente de câmera
- Otimização de re-renders com useMemo/useCallback

### Segurança

- Validação server-side obrigatória
- RLS policies no Supabase
- Sanitização de inputs
- Rate limiting nas APIs

### Acessibilidade

- Labels apropriados
- Navegação por teclado
- Aria-labels para screen readers
- Contraste adequado

### PWA/Mobile

- Responsive design
- Touch-friendly buttons
- Câmera nativa em dispositivos móveis
- Offline capability (opcional)

## APIs Externas (Opcional)

### Integração com APIs de Produtos

- **Open Food Facts API:** Para produtos alimentícios
- **UPC Database:** Para busca por EAN
- **Cosmos API:** Base de dados brasileira

```typescript
const fetchProductByEAN = async (ean: string) => {
  const response = await fetch(
    `https://api.cosmos.bluesoft.com.br/gtins/${ean}.json`
  );
  return response.json();
};
```

## Testes

### Testes Unitários

- Validação de EAN
- Schemas Zod
- Funções utilitárias

### Testes E2E

- Fluxo completo de cadastro
- Escaneamento de código
- Estados de erro

## Monitoramento e Analytics

- Taxa de sucesso no cadastro
- Uso do scanner vs. manual
- Performance da busca por EAN

### Logs

- Erros de validação
- Falhas na câmera
- Problemas de rede
- Performance queries

### Funcionalidades Avançadas

- Importação em lote (CSV/Excel)
