# Plano de Implementação - Sistema de Cadastro de Produtos

## Visão Geral

Implementar um sistema completo de cadastro de produtos com integração ao Supabase, incluindo busca por EAN existente e escaneamento de código de barras via câmera.

## Estrutura de Dados

### Tabela `produtos` (Supabase)

nome_do_produto
text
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

ean
text
string

peso_do_produto
double precision
number

## Funcionalidades Principais

### 1. Formulário Manual de Cadastro

- **Campos obrigatórios:**

  - Nome do produto (text)
  - Data de validade (date)
  - Lote do produto (text)
  - Quantidade em estoque (number)
  - EAN (text com validação)
  - Peso do produto (number)

- **Validações:**
  - EAN: 13 dígitos numéricos
  - Data de validade: não pode ser anterior à data atual
  - Quantidade e peso: números positivos
  - Nome e lote: obrigatórios

### 2. Busca por EAN Existente

- **Funcionalidade:** Ao inserir um EAN, verificar se já existe no banco
- **Comportamento:** Se existir, preencher automaticamente nome e peso
- **Implementação:** Debounced search no campo EAN

### 3. Escaneamento de Código de Barras

- **Biblioteca:** `@zxing/library` ou `quagga2`
- **Funcionalidade:** Abrir câmera, escanear código EAN
- **Integração:** API externa para buscar dados do produto (opcional)

## Dependências Necessárias

### Pacotes a Instalar

```bash
pnpm add @zxing/library @zxing/browser
pnpm add react-webcam
pnpm add @hookform/resolvers zod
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
│   ├── ProductForm.tsx               # Formulário manual
│   ├── BarcodeScanner.tsx            # Scanner de código de barras
│   ├── ProductSearch.tsx             # Busca por EAN
│   └── FormActions.tsx               # Botões de ação
├── actions/
│   ├── createProduct.ts              # Server Action para criar produto
│   ├── searchProductByEAN.ts         # Server Action para buscar por EAN
│   └── validateEAN.ts                # Validação de EAN
├── hooks/
│   ├── useProductForm.ts             # Hook do formulário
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
   - Integração com busca por EAN
   - Loading states e feedback visual

2. **BarcodeScanner.tsx**
   - Modal/Dialog para câmera
   - Integração com @zxing/library
   - Tratamento de erros de câmera
   - Fallback para input manual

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

   - Gerenciar estado do formulário
   - Integrar com Server Actions
   - Estados de loading e erro

2. **useBarcodeScanner.ts**
   - Controlar estado da câmera
   - Processar resultado do scan
   - Integrar com formulário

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

### Cenário 1: Cadastro Manual

1. Usuário acessa página de cadastro
2. Preenche campos manualmente
3. Ao inserir EAN, busca automática verifica duplicatas
4. Se encontrar, preenche nome e peso automaticamente
5. Submete formulário
6. Validação e salvamento no Supabase
7. Feedback de sucesso/erro

### Cenário 2: Escaneamento de Código

1. Usuário clica em "Escanear Código"
2. Modal abre com câmera
3. Usuário posiciona código na câmera
4. Sistema lê EAN automaticamente
5. Busca produto existente ou API externa
6. Preenche campos automaticamente
7. Usuário confirma e submete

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
