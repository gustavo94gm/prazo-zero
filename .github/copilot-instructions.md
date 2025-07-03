# Copilot Instructions - Prazo Zero

## Core Commands

### Development

- `pnpm dev` - Start development server with Turbopack
- `pnpm build` - Build production application
- `pnpm start` - Start production server
- `pnpm lint` - Run ESLint

### Testing & Quality

- Tests not configured yet (consider Vitest + Playwright setup)
- Prettier formatting enforced via pnpm overrides
- ESLint with Next.js config enabled

### Database & Migrations

- PostgreSQL database with Better Auth integration
- SQL schema files in `better-auth-schema.sql`
- Supabase integration (environment variables required)

## Architecture Overview

### Tech Stack

- **Framework:** Next.js 15 (App Router)
- **Authentication:** Better Auth with PostgreSQL
- **Database:** PostgreSQL (via pg driver) + Supabase
- **Styling:** Tailwind CSS + Radix UI + Shadcn/ui
- **State:** Zustand + React Query (@tanstack/react-query)
- **Forms:** React Hook Form + Zod validation
- **Email:** Resend integration
- **Barcode/QR:** html5-qrcode + jsbarcode

### Key Dependencies

- Better Auth for authentication (replacing Supabase Auth)
- Radix UI primitives for accessible components
- Class Variance Authority (CVA) for component variants
- Date-fns for date manipulation
- Framer Motion for animations
- React Webcam for camera access

### External Services

- **Database:** PostgreSQL with Better Auth schema
- **Secondary DB:** Supabase for data storage
- **Email:** Resend API
- **OAuth:** Google (configured in Better Auth)

## Project Structure

### Source Organization

```
src/
├── app/                    # Next.js App Router
│   ├── (api)/             # API route groups
│   ├── (auth)/            # Auth pages (sign-in, sign-up)
│   ├── (protected)/       # Protected dashboard pages
│   ├── actions/           # Server Actions
│   ├── api/               # API routes
│   └── auth/              # Auth callbacks
├── components/            # Shared UI components
│   └── ui/                # Shadcn/ui primitives
├── hooks/                 # Custom React hooks
├── lib/                   # Libraries & configurations
├── providers/             # React providers
├── store/                 # Zustand stores
├── types/                 # TypeScript type definitions
└── utils/                 # Pure utility functions
```

### Route Groups

- `(auth)` - Public authentication pages with special layout
- `(protected)` - Dashboard pages requiring authentication
- `(api)` - API routes with different structure

### Key Modules

- **Authentication:** Better Auth with email/password + Google OAuth
- **Product Management:** EAN scanning, inventory tracking
- **Real-time Data:** Supabase subscriptions for live updates
- **Theme System:** Dark/light mode with next-themes

## Style Guide

### TypeScript Standards

- Strict TypeScript enabled
- Path aliases: `@/*` maps to `src/*`
- Zod schemas for runtime validation
- Type inference preferred over explicit typing

### Component Architecture

- **UI Components:** Pure, reusable Radix-based components in `components/ui/`
- **Feature Components:** Business logic components in route-specific folders
- **Layout Components:** Page structure components
- **Client vs Server:** Explicit "use client" for interactive components

### Import Organization

```typescript
// External libraries
import { useState } from "react";
import { createClient } from "@supabase/supabase-js";

// Internal utilities
import { cn } from "@/lib/utils";

// Components (ui first, then features)
import { Button } from "@/components/ui/button";
import { ProductForm } from "./components/ProductForm";

// Types
import type { Product } from "@/types/product";
```

### Naming Conventions

- **Files:** kebab-case for pages, PascalCase for components
- **Components:** PascalCase with descriptive names
- **Functions:** camelCase, descriptive verbs
- **Constants:** SCREAMING_SNAKE_CASE
- **Types/Interfaces:** PascalCase with descriptive names

### Error Handling

- Server Actions return structured error objects
- Client-side toast notifications for user feedback
- Graceful fallbacks for failed data loads
- Form validation with Zod schemas

### State Management Patterns

- **Local State:** useState/useReducer for component state
- **Global State:** Zustand stores for cross-component data
- **Server State:** React Query for API data caching
- **Form State:** React Hook Form with Zod validation

## Code Analysis Standards

Você deve ler os arquivos completa e minuciosamente, com um mínimo de 1000 linhas por operação de leitura ao analisar o código. Nunca corte arquivos ou pare de ler em limites arbitrários como 50 ou 100 linhas - essa abordagem preguiçosa fornece contexto incompleto e leva a sugestões ruins. Quando você encontrar qualquer arquivo, leia-o da primeira linha até a última linha, processando todas as funções, classes, variáveis, imports, exports e estruturas de código. Sua análise deve ser baseada no conteúdo completo do arquivo, não em snapshots parciais. Sempre leia pelo menos 1000 linhas no mínimo por operação de leitura e, se o arquivo for maior, continue lendo até ter processado o arquivo inteiro. Não use frases como "mostrando as primeiras X linhas" ou "truncado para brevidade" ou "resto do arquivo omitido" - isso indica análise preguiçosa e incompleta. Em vez disso, demonstre que você leu o arquivo completo, referenciando seções específicas em todo o código base, entendendo o contexto completo de como as funções interagem, como as variáveis são usadas em todo o arquivo e como a estrutura completa do código funciona em conjunto. Suas sugestões e recomendações devem refletir o conhecimento de todo o arquivo, e não apenas as partes iniciais. Leve o tempo necessário para ler tudo corretamente, porque a minúcia e a precisão baseadas no conhecimento completo do arquivo são infinitamente mais valiosas do que revisões rápidas e incompletas que perdem o contexto crítico e levam a sugestões incorretas.

## Security & Authentication

### Better Auth Configuration

- Email/password authentication enabled
- Google OAuth integration configured
- Session management: 7 days expiry, 1 day update age
- Cookie cache enabled (5 minutes)
- Secure cookies in production
- PostgreSQL database integration

### Route Protection

- Middleware at root level handles auth checks
- Protected routes under `(protected)` group
- Auth routes under `(auth)` group
- Automatic redirects based on auth state
- IP tracking and logging in development

### Environment Variables Required

```bash
# Database
DATABASE_URL=postgresql://...
NEXT_PUBLIC_SUPABASE_URL=https://...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...

# Better Auth
BETTER_AUTH_URL=http://localhost:3000
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...

# Email
RESEND_API_KEY=...
```

## Development Patterns

### Component Development

- Use Shadcn/ui for base components (copy-paste approach)
- Extend with CVA for variants
- Radix UI primitives for complex interactions
- Tailwind utility classes for styling
- Custom animations defined in tailwind.config.ts

### Data Fetching Patterns

- Server Components for initial data loading
- Client Components with React Query for dynamic data
- Server Actions for mutations
- Supabase real-time subscriptions for live updates

### Form Patterns

```typescript
// Standard form pattern with Zod + React Hook Form
const schema = z.object({
  name: z.string().min(1, "Required"),
  email: z.string().email("Invalid email"),
});

type FormData = z.infer<typeof schema>;

export function MyForm() {
  const form = useForm<FormData>({
    resolver: zodResolver(schema),
  });
  // ... form logic
}
```

### State Management

- Zustand for global client state
- React Query for server state
- Form state with React Hook Form
- Theme state with next-themes provider

## Specific Business Logic

### Product Management System

- EAN barcode scanning functionality
- Product inventory tracking
- Expiration date monitoring
- Multi-market support
- Product information database integration

### Key Features Implemented

- Real-time product notifications
- Barcode generation and scanning
- Product registration with camera integration
- Market-specific product management
- Alert system for expiring products

### Planned Features (from PLANO_IMPLEMENTACAO.md)

- Unified EAN input component
- Automatic product lookup by EAN
- Camera-based barcode scanning
- Form state control based on EAN presence
- Integration with external product APIs

## Performance Considerations

### Optimization Strategies

- Next.js App Router with automatic code splitting
- Tailwind CSS with automatic purging
- React Query for efficient data caching
- Supabase for optimized database queries
- Image optimization with Next.js Image component

### Caching Strategy

- React Query for API responses
- Better Auth cookie cache (5 minutes)
- Browser cache for static assets
- Database query optimization

## Docker & Deployment

### Container Setup

- Multi-stage Dockerfile for production
- Docker Compose for local development
- Health checks configured
- Environment variable management
- Port 3000 exposed

### Production Considerations

- Secure cookies enabled in production
- HTTPS enforcement
- Database connection pooling
- Monitoring and logging setup

## Testing Strategy (Recommended)

### Suggested Test Setup

- **Unit Tests:** Vitest for utilities and pure functions
- **Component Tests:** React Testing Library for UI components
- **Integration Tests:** Playwright for user flows
- **API Tests:** Tests for Server Actions and API routes

### Critical Test Areas

- Authentication flows
- Product registration process
- Barcode scanning functionality
- Form validation
- Real-time data updates

Nesta parte, estabelecemos a base para uma aplicação robusta e manutenível. As decisões tomadas aqui são cruciais para a escalabilidade e a sanidade da equipe de desenvolvimento a longo prazo.

# Capítulo 1: Estruturando para Escalabilidade e Manutenção

Uma estrutura de projeto bem definida não é apenas uma questão de organização; é a manifestação física da arquitetura do software. Uma organização lógica e consistente impacta diretamente a velocidade de desenvolvimento, a facilidade de manutenção e a capacidade de uma equipe de colaborar eficientemente, especialmente em projetos de grande escala.

A Decisão Crítica: O Diretório src/

Uma das primeiras decisões arquiteturais em um novo projeto Next.js é a utilização de um diretório src/. Embora o Next.js funcione perfeitamente sem ele, a adoção de um diretório src/ na raiz do projeto é uma prática altamente recomendada por diversas razões estratégicas.

Primeiramente, ele cria uma separação clara e inequívoca entre o código-fonte da aplicação e os arquivos de configuração do projeto (como next.config.js, tsconfig.json, postcss.config.js, etc.). Essa demarcação resulta em um diretório raiz mais limpo e menos poluído, facilitando a navegação e a localização de arquivos de configuração críticos. Em segundo lugar, ter todo o código-fonte contido em um único diretório simplifica a configuração de ferramentas de desenvolvimento, como linters, formatadores e processos de build, que podem ser direcionados para inspecionar apenas o diretório

src/. Por fim, essa estrutura é consistente com a convenção adotada por muitos outros projetos no ecossistema JavaScript e TypeScript, tornando a base de código mais familiar para novos desenvolvedores que se juntam à equipe.

Uma estrutura de alto nível recomendada, portanto, seria:

my-nextjs-project/
├── src/
│ ├── app/
│ ├── components/
│ ├── lib/
│ ├── utils/
│ └── styles/
├── public/
├──.env.local
├── next.config.mjs
├── package.json
└── tsconfig.json

Organização do App Router: Rotas, Layouts e Grupos de Rota

Com o App Router do Next.js 15, a estrutura de pastas dentro de src/app/ mapeia diretamente para as rotas da URL da aplicação. Essa abordagem baseada em sistema de arquivos é intuitiva e torna as URLs previsíveis. Para uma organização eficaz, é fundamental dominar o uso de arquivos e pastas convencionais:

    Pastas como Rotas: Cada pasta criada dentro de app/ define um novo segmento de rota na URL. Por exemplo, src/app/dashboard/settings/ corresponde à rota /dashboard/settings.

    page.tsx: Este arquivo é o componente React que será renderizado para um segmento de rota específico. Ele é o ponto de entrada da UI para aquela rota.

layout.tsx: Define uma UI compartilhada que envolve segmentos de rota filhos. Layouts podem ser aninhados e preservam o estado durante a navegação, evitando re-renderizações desnecessárias de componentes como barras de navegação ou sidebars.

loading.tsx: Este arquivo permite criar uma UI de carregamento instantâneo que é exibida enquanto o conteúdo da rota está sendo renderizado no servidor. Ele se integra automaticamente com o Suspense do React.

error.tsx: Funciona como uma barreira de erro (Error Boundary) para um segmento de rota, capturando exceções nos seus componentes filhos e renderizando uma UI de fallback. Isso impede que um erro em uma parte da UI quebre a aplicação inteira.

Grupos de Rota (group): Pastas nomeadas com parênteses, como (auth), são usadas para agrupar rotas relacionadas logicamente sem afetar a estrutura da URL. Isso é extremamente útil para organizar seções da aplicação ou para aplicar um layout específico a um conjunto de rotas. Por exemplo, as rotas (auth)/login e (auth)/register serão acessíveis como /login e /register, mas podem compartilhar um layout definido em (auth)/layout.tsx.

    Rotas Dinâmicas [slug]: Pastas nomeadas com colchetes, como app/blog/[slug], permitem criar rotas que correspondem a parâmetros dinâmicos na URL, essencial para páginas de detalhes de produtos, posts de blog, etc.

Arquitetura de Componentes: A Tríade ui/, layout/, e features/

Para evitar o que se pode chamar de "explosão de arquivos de componentes" — um único diretório components/ com centenas de arquivos desorganizados — é vital adotar uma arquitetura de componentes modular e escalável. Uma abordagem comprovada divide os componentes em três categorias distintas, refletindo seus diferentes níveis de responsabilidade e reutilização:

    src/components/ui/: Este diretório é o lar dos seus componentes de UI mais básicos e puros. Pense neles como os blocos de Lego do seu design system: Button, Input, Card, Modal, Checkbox, etc. Esses componentes são agnósticos em relação à lógica de negócio, recebem dados via props e são altamente reutilizáveis em toda a aplicação. A metodologia do Shadcn UI, que copia o código-fonte dos componentes para o projeto, se alinha perfeitamente com essa estrutura, populando este diretório.

src/components/layout/: Aqui residem os componentes estruturais maiores que definem o esqueleto da sua aplicação. Componentes como Header, Footer, Sidebar, e Navbar pertencem a este diretório. Eles compõem a UI geral e frequentemente utilizam componentes do diretório ui/.

src/components/features/: Este é o diretório para componentes específicos de uma funcionalidade (feature) da aplicação. Eles podem conter lógica de negócio, gerenciar estado e orquestrar chamadas de dados. Por exemplo, features/auth/LoginForm.tsx ou features/dashboard/AnalyticsChart.tsx. Esses componentes são mais complexos, compõem elementos de ui/ e layout/, e geralmente são menos reutilizáveis fora do seu contexto de feature específico.

Essa separação não é apenas organizacional; ela reflete princípios de design de software como a Responsabilidade Única (SRP). O diretório

ui tem a responsabilidade da apresentação visual primitiva; layout tem a responsabilidade da estrutura da página; e features tem a responsabilidade da lógica de negócio específica. Essa arquitetura torna o sistema mais fácil de entender, testar e manter.

Distinção e Organização de lib/ vs. utils/

A confusão entre os diretórios lib e utils é comum e pode levar a um "buraco negro de utilitários" (Utils Black Hole), onde um único arquivo utils.ts cresce para milhares de linhas com funções não relacionadas. Estabelecer uma distinção clara é fundamental:

    src/lib/ (Biblioteca): Este diretório deve conter o código que lida com a "lógica de integração" da sua aplicação. Ele é responsável por se comunicar com o mundo exterior ou implementar lógica de negócio central e reutilizável. Geralmente, as funções aqui têm efeitos colaterais (ex: chamadas de rede, acesso a banco de dados).

        Exemplos: lib/supabase.ts (configuração dos clientes Supabase), lib/auth.ts (funções de autenticação que interagem com o Supabase), lib/stripe.ts (integração com a API do Stripe), lib/schemas.ts (definições de esquemas Zod).

src/utils/ (Utilitários): Este diretório é reservado para funções puras, auxiliares e genéricas. Uma função pura sempre retorna o mesmo resultado para os mesmos argumentos e não possui efeitos colaterais observáveis. Elas são facilmente testáveis em isolamento.

    Exemplos: utils/formatting.ts (funções para formatar datas, moedas, etc.), utils/cn.ts (a função auxiliar para mesclar classes do Tailwind, comumente gerada pelo Shadcn UI), utils/helpers.ts (outras pequenas funções de ajuda sem dependências externas).

Essa separação de preocupações entre lógica de integração (impura) e lógica de cálculo (pura) melhora drasticamente a testabilidade e a manutenibilidade do código.

Configuração Avançada do tsconfig.json com Path Aliases

Para evitar os infames caminhos de importação relativos como import { Button } from '../../../components/ui/Button';, a configuração de aliases de caminho (path aliases) no tsconfig.json é indispensável. O Next.js oferece suporte nativo para as opções baseUrl e paths.

A configuração recomendada para um projeto com diretório src/ é:
JSON

// tsconfig.json
{
"compilerOptions": {
//... outras opções
"baseUrl": ".",
"paths": {
"@/_": ["./src/_"]
}
}
}

    "baseUrl": ".": Define o diretório raiz do projeto como a base para resolver importações absolutas.

    "paths": { "@/*": ["./src/*"] }: Cria um alias @/ que mapeia diretamente para o diretório src/.

Com essa configuração, as importações se tornam limpas, legíveis e resilientes à refatoração de estrutura de arquivos :

TypeScript

// Antes
import { Button } from '../../components/ui/button';
import { supabase } from '../../lib/supabase';

// Depois
import { Button } from '@/components/ui/button';
import { supabase } from '@/lib/supabase';

A adoção dessas práticas de estruturação desde o início do projeto estabelece uma base sólida que paga dividendos contínuos em termos de clareza, manutenibilidade e produtividade do desenvolvedor.

## Capítulo 2: Garantindo Qualidade de Código com Ferramentas Essenciais

Manter a qualidade e a consistência do código em uma equipe é um desafio que se intensifica com o crescimento do projeto. A automação de padrões de código não é um luxo, mas uma necessidade para garantir a manutenibilidade e reduzir a carga cognitiva dos desenvolvedores. Na era da programação assistida por IA, onde grandes blocos de código podem ser gerados rapidamente, ter um sistema robusto de verificação automática torna-se uma linha de defesa essencial contra inconsistências e "código quase correto".

Configuração Integrada de ESLint e Prettier para TypeScript

ESLint e Prettier são duas ferramentas fundamentais que, quando combinadas, formam a espinha dorsal da qualidade de código estático.

    ESLint: É uma ferramenta de análise de código estático (linter) que identifica padrões problemáticos no código. Ele vai além da formatação, detectando possíveis bugs, uso de anti-patterns e garantindo a adesão a boas práticas de codificação.

Prettier: É um formatador de código opinativo. Sua única função é analisar o código e reescrevê-lo com regras de estilo consistentes, como comprimento de linha, uso de aspas e espaçamento.

A integração correta evita conflitos e otimiza o fluxo de trabalho. A configuração recomendada envolve os seguintes pacotes:
Bash

npm install --save-dev eslint prettier eslint-plugin-react @typescript-eslint/parser @typescript-eslint/eslint-plugin eslint-config-prettier eslint-plugin-prettier prettier-plugin-tailwindcss

    eslint-config-prettier: Desativa as regras de estilo do ESLint que podem entrar em conflito com o Prettier, garantindo que o Prettier seja a única fonte de verdade para formatação.

eslint-plugin-prettier: Executa o Prettier como uma regra do ESLint. Isso permite que problemas de formatação sejam reportados diretamente no editor, junto com outros erros de linting.

prettier-plugin-tailwindcss: Um plugin essencial para o Prettier que ordena automaticamente as classes do Tailwind CSS, seguindo uma ordem lógica e consistente, o que melhora muito a legibilidade dos componentes.

O arquivo de configuração .eslintrc.json deve estender as configurações recomendadas para Next.js e Prettier:
JSON

//.eslintrc.json
{
"extends": [
"next/core-web-vitals",
"plugin:react/recommended",
"plugin:@typescript-eslint/recommended",
"plugin:prettier/recommended" // Garante que esta seja a última extensão
],
"plugins": ["react", "@typescript-eslint"],
"rules": {
// Adicione regras customizadas aqui, se necessário
}
}

E o arquivo prettier.config.js define as regras de formatação:
JavaScript

// prettier.config.js
module.exports = {
semi: true,
trailingComma: 'all',
singleQuote: true,
printWidth: 100,
tabWidth: 2,
plugins: ["prettier-plugin-tailwindcss"],
};

Automatizando Verificações com Husky e Git Hooks

Configurar ESLint e Prettier é o primeiro passo. Garantir que eles sejam executados de forma consistente é o segundo, e é aqui que o Husky se torna indispensável. Husky é uma ferramenta que facilita o gerenciamento de Git hooks, que são scripts executados em momentos específicos do ciclo de vida do Git (como antes de um commit ou push).

A configuração envolve:

    Instalar e inicializar o Husky:
    Bash

npm install --save-dev husky
npx husky install

Isso cria um diretório .husky/ no projeto.

Criar o hook de pre-commit: Este hook será executado antes de cada commit ser finalizado.
Bash

npx husky add.husky/pre-commit "npm run lint && npm run format"

Este comando cria um script em .husky/pre-commit que executa os comandos de lint e formatação definidos no package.json. Se o lint encontrar erros, o commit será abortado, forçando o desenvolvedor a corrigir os problemas. O format garante que todo o código comitado esteja formatado de maneira consistente.

A implementação de um gate de qualidade automatizado como este é uma mudança fundamental de uma abordagem reativa (corrigir problemas em code review) para uma abordagem proativa (prevenir que problemas entrem na base de código). Ele estabelece um padrão mínimo de qualidade para todo o código, independentemente de sua origem — seja de um desenvolvedor júnior, sênior ou de uma ferramenta de IA. Isso libera o tempo valioso da revisão de código para focar em aspectos mais complexos como lógica de negócio, arquitetura e performance, em vez de debater sobre a colocação de uma vírgula.

## Parte II: A Camada de Renderização - UI e Estilização

Esta parte foca na construção da interface do usuário, combinando a flexibilidade do Tailwind CSS com a robustez e acessibilidade dos componentes Radix, implementados através da conveniência do Shadcn UI. Essa abordagem em camadas representa o estado da arte no desenvolvimento de UI moderno, separando preocupações de estilo, comportamento e implementação.

## Capítulo 3: Estilização Moderna com Tailwind CSS v3

Tailwind CSS é um framework CSS "utility-first" que fornece classes de baixo nível para construir designs customizados diretamente no markup, sem sair do HTML ou JSX. Sua popularidade massiva deve-se à experiência de desenvolvimento rápida e à consistência que impõe.

Instalação e Configuração Detalhada no Next.js 15

A integração do Tailwind CSS em um projeto Next.js 15 é um processo bem estabelecido.

    Instalação das Dependências: O primeiro passo é instalar o Tailwind e suas dependências de peer, postcss e autoprefixer.
    Bash

npm install -D tailwindcss@^3.0 postcss autoprefixer

Inicialização: O comando de inicialização do Tailwind cria os arquivos de configuração essenciais.
Bash

npx tailwindcss init -p

Este comando gera dois arquivos na raiz do projeto: tailwind.config.js e postcss.config.js.

Configuração dos Caminhos (Template Paths): Esta é a etapa mais crucial. É necessário informar ao Tailwind onde seus arquivos de template (componentes React, páginas, etc.) estão localizados para que ele possa escanear as classes utilizadas. No tailwind.config.js, a propriedade content deve ser configurada para incluir todos os arquivos relevantes dentro do diretório src/.
JavaScript

// tailwind.config.js
/** @type {import('tailwindcss').Config} \*/
module.exports = {
content: [
"./src/pages/**/_.{js,ts,jsx,tsx,mdx}",
"./src/components/\*\*/_.{js,ts,jsx,tsx,mdx}",
"./src/app/\*_/_.{js,ts,jsx,tsx,mdx}",
],
theme: {
extend: {},
},
plugins:,
};

Inclusão das Diretivas no CSS Global: Por fim, as diretivas do Tailwind devem ser adicionadas ao seu arquivo CSS global, tipicamente src/app/globals.css.
CSS

/_ src/app/globals.css _/
@tailwind base;
@tailwind components;
@tailwind utilities;

    Essas diretivas injetam os estilos base do Tailwind, as classes de componentes e as classes de utilitários no seu CSS final.

Otimização da Configuração para Produção

Uma das maiores vantagens do Tailwind CSS v3 é que a otimização para produção é praticamente automática. O processo, conhecido como "purging" ou "tree-shaking", remove todas as classes de utilitários não utilizadas do arquivo CSS final. Isso é feito com base nos caminhos definidos na propriedade content do tailwind.config.js. O resultado é um arquivo CSS de produção extremamente pequeno, contendo apenas os estilos que sua aplicação de fato utiliza, o que melhora significativamente a performance de carregamento da página.

## Capítulo 4: A Base da Acessibilidade: Radix UI Primitives

Enquanto o Tailwind resolve o problema da estilização, ele não aborda a complexa lógica de comportamento e acessibilidade de componentes de UI interativos como dropdowns, modais ou caixas de diálogo. É aqui que entra o Radix UI.

Compreendendo a Filosofia "Headless UI"

Radix UI é uma biblioteca de componentes "headless" (sem cabeça). Isso significa que ela fornece primitivas de UI que são:

    Não estilizadas: Elas vêm sem nenhum estilo visual, oferecendo uma tela em branco para os desenvolvedores aplicarem seu próprio sistema de design. Isso elimina a dor de cabeça de ter que sobrescrever estilos padrão de bibliotecas de componentes mais opinativas.

Funcionais e Acessíveis: Elas encapsulam toda a lógica de estado, interações de teclado, gerenciamento de foco e, crucialmente, a conformidade com as diretrizes WAI-ARIA para acessibilidade. Construir um menu dropdown acessível do zero, por exemplo, é uma tarefa notoriamente difícil que o Radix resolve de forma robusta.

Essa abordagem permite que os desenvolvedores se concentrem na aparência (usando Tailwind) sem se preocupar com a complexa implementação de comportamento e acessibilidade.

Integrando e Estilizando Primitivas Radix com Tailwind CSS

A integração entre Radix e Tailwind é notavelmente fluida.

    Instalação Individual: Diferente de muitas bibliotecas, os componentes Radix são instalados individualmente, mantendo o bundle do projeto enxuto.
    Bash

npm install @radix-ui/react-accordion

Estilização Direta: As classes do Tailwind podem ser aplicadas diretamente à prop className dos componentes Radix.
JavaScript

import \* as Accordion from '@radix-ui/react-accordion';

const MyAccordion = () => (
<Accordion.Root type="single" collapsible className="w-full bg-gray-100 rounded-md shadow-sm">
<Accordion.Item value="item-1" className="border-b">
<Accordion.Header>
<Accordion.Trigger className="flex justify-between w-full p-4 font-medium text-left hover:bg-gray-200">
Is it accessible?
</Accordion.Trigger>
</Accordion.Header>
<Accordion.Content className="p-4 text-gray-700">
Yes. It adheres to the WAI-ARIA design pattern.
</Accordion.Content>
</Accordion.Item>
</Accordion.Root>
);

Estilização de Estados: Radix expõe o estado atual de seus componentes através de atributos data-state. Por exemplo, um Accordion.Item aberto terá o atributo data-state="open". O Tailwind pode mirar nesses atributos usando variantes, permitindo uma estilização de estado declarativa e poderosa.
JavaScript

// tailwind.config.js
// Nenhuma configuração extra é necessária para a maioria dos casos, mas para variantes mais complexas, pode-se usar plugins.
// O Tailwind moderno suporta seletores de atributos de dados nativamente.

JavaScript

// No componente
<Accordion.Trigger className="... data-[state=open]:rotate-180 transition-transform">
{/_... _/}
</Accordion.Trigger>

## Capítulo 5: Implementando um Design System com Shadcn UI

Shadcn UI é a camada final que une a funcionalidade do Radix e a estilização do Tailwind com uma experiência de desenvolvimento excepcional. É importante ressaltar: Shadcn UI não é uma biblioteca de componentes em node_modules. É uma coleção de componentes reutilizáveis que você pode copiar e colar em seu aplicativo.

Inicialização via CLI e o Papel do components.json

O processo começa com o CLI do Shadcn:
Bash

npx shadcn-ui@latest init

O CLI guiará o desenvolvedor através de uma série de perguntas de configuração:

    Estilo: "Default" ou "New York", que são temas pré-definidos.

Cor Base: Define a paleta de cores primária.

Variáveis CSS: A opção recomendada ("Yes") configura o globals.css e o tailwind.config.js para usar variáveis CSS para cores, permitindo uma fácil implementação de temas (claro/escuro).

Este processo cria um arquivo components.json na raiz do projeto, que armazena essas escolhas de configuração para que o CLI possa usá-las ao adicionar novos componentes no futuro. Ele também modifica os arquivos de configuração existentes para integrar o sistema de temas.

Adicionando e Personalizando Componentes

Para adicionar um componente, como um botão, usa-se o CLI:
Bash

npx shadcn-ui@latest add button

O que acontece em seguida é o cerne da filosofia do Shadcn: em vez de adicionar uma dependência, o comando copia o código-fonte do componente Button.tsx (que internamente usa @radix-ui/react-button e classes Tailwind) para o seu diretório, tipicamente src/components/ui/. A partir desse momento, o componente é seu. Você tem total propriedade e controle sobre ele, podendo modificá-lo como quiser.

Criando Variantes de Componentes com class-variance-authority

Ao inspecionar o código de um componente Shadcn, você encontrará o uso da biblioteca class-variance-authority (CVA). A função cva é uma ferramenta poderosa para criar variantes de componentes de forma declarativa e type-safe.

TypeScript

// Exemplo de código dentro de components/ui/button.tsx
import { cva, type VariantProps } from "class-variance-authority";

const buttonVariants = cva(
"inline-flex items-center justify-center...", // Classes base
{
variants: {
variant: {
default: "bg-primary text-primary-foreground hover:bg-primary/90",
destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
//... outras variantes
},
size: {
default: "h-10 px-4 py-2",
sm: "h-9 rounded-md px-3",
//... outros tamanhos
},
},
defaultVariants: {
variant: "default",
size: "default",
},
}
);

Para adicionar uma nova variante, basta editar este arquivo. Por exemplo, para criar um botão de "aviso":
TypeScript

// Adicionar dentro do objeto `variant`
warning: "bg-yellow-500 text-primary-foreground hover:bg-yellow-500/90",

Agora, você pode usar <Button variant="warning">Aviso</Button> em sua aplicação.

Essa abordagem de UI representa uma evolução significativa. Passamos de bibliotecas monolíticas para uma composição em camadas: Radix para o comportamento e acessibilidade, Tailwind para o sistema de design de baixo nível, e Shadcn como um acelerador que fornece implementações bem-construídas e totalmente personalizáveis. O paradigma muda de "consumir componentes" para "possuir componentes", resolvendo o antigo conflito entre conveniência e personalização. O desenvolvedor obtém uma base sólida e acessível, um sistema de design flexível e a liberdade total para adaptar cada detalhe da UI às necessidades do projeto.

## Parte III: O Coração do Next.js 15 - Arquitetura Centrada no Servidor

Esta seção explora a mudança de paradigma fundamental introduzida pelo App Router do Next.js: uma arquitetura onde o servidor recupera seu papel central. Isso resulta em melhorias significativas de performance, segurança e experiência do desenvolvedor, ao mover a renderização e a lógica de dados para o servidor por padrão.

## Capítulo 6: Dominando Server Components e Client Components

A distinção entre Server Components (Componentes de Servidor) e Client Components (Componentes de Cliente) é a base da nova arquitetura do Next.js. Compreender quando e por que usar cada um é essencial para construir aplicações eficientes.

Análise Comparativa: Quando e Por Que Usar Cada Um

Por padrão, todos os componentes dentro do diretório app/ são Server Components. Eles são renderizados no servidor e o HTML resultante é enviado para o cliente. Para adicionar interatividade, é preciso optar explicitamente por Client Components usando a diretiva "use client" no topo do arquivo.

Server Components são ideais para:

    Acesso Direto a Dados: Realizar fetch de dados de APIs ou acessar diretamente um banco de dados. Isso mantém a lógica de dados próxima da fonte, reduzindo a latência.

Segurança: Manter dados sensíveis e lógica de negócio, como chaves de API e tokens, seguros no servidor, sem nunca expô-los ao navegador.

Performance: Reduzir drasticamente a quantidade de JavaScript enviada ao cliente, o que leva a um carregamento inicial de página mais rápido (melhor First Contentful Paint - FCP) e melhora o SEO.

Client Components são necessários para:

    Interatividade e Estado: Usar hooks como useState e useEffect para gerenciar estado e responder a eventos do usuário (ex: onClick, onChange).

APIs do Navegador: Acessar APIs exclusivas do ambiente do cliente, como localStorage, window, ou navigator.geolocation.

Hooks Customizados: Utilizar hooks customizados que dependem de estado ou efeitos.

A tabela a seguir resume as principais diferenças e casos de uso:

Característica/ Server Component/ Client Component

Local de Renderização/ Servidor/ Cliente (após hidratação inicial no servidor)
Acesso a Backend/DB/ Direto (async/await)/ Indireto (via fetch ou Server Actions)
Estado (useState)/ Não suportado/ Suportado
Efeitos (useEffect)/ Não suportado/ Suportado
Acesso a APIs do Navegador/ Não suportado/ Suportado
Bundle JS do Cliente/ Zero/ Incluído
Performance (FCP)/ Excelente/ Depende do tamanho do bundle
SEO/ Excelente/ Bom (com SSR)

Padrões de Composição Avançados

A verdadeira força do modelo reside na capacidade de compor esses dois tipos de componentes de forma inteligente.

    Intercalando Componentes (Passing Server Components as children): Um padrão poderoso é passar Server Components como children para um Client Component. Imagine um componente <Modal> ('use client') que gerencia seu próprio estado de visibilidade (aberto/fechado). O conteúdo desse modal, no entanto, pode ser um Server Component, como <ProductDetails>, que busca dados do produto no servidor.
    JavaScript

// app/page.tsx (Server Component)
import Modal from '@/components/ui/modal';
import ProductDetails from '@/components/features/product-details';

export default function Page() {
return (
<Modal>
<ProductDetails productId="123" />
</Modal>
);
}

Neste caso, o <ProductDetails> é renderizado no servidor, e seu HTML é passado como uma prop para o <Modal> cliente. Isso permite criar "slots" em componentes interativos que são preenchidos com conteúdo dinâmico e rico em dados, renderizado no servidor.

"Wrapping" de Bibliotecas de Terceiros: Muitas bibliotecas de terceiros (ex: carrosséis de imagens, editores de texto ricos) dependem de hooks de cliente e não vêm com a diretiva "use client". Para usá-las em um ambiente de Server Components, a prática correta é criar um componente de "invólucro" (wrapper) que importa a biblioteca e exporta-a com a diretiva "use client".
JavaScript

// app/components/ui/carousel-wrapper.tsx
'use client';
import { ThirdPartyCarousel } from 'some-carousel-library';
export default ThirdPartyCarousel;

Agora, você pode importar CarouselWrapper em qualquer Server Component, pois o Next.js saberá que ele pertence ao bundle do cliente.

Gerenciando o Limite Cliente-Servidor

O Next.js gerencia a comunicação entre os dois ambientes através de um formato de dados especial chamado React Server Component Payload (RSC Payload). Este payload é uma representação compacta da árvore de UI renderizada pelos Server Components, contendo placeholders para onde os Client Components devem ser inseridos e as props passadas para eles.

Para evitar o "envenenamento de ambiente" (importar acidentalmente código de servidor no cliente ou vice-versa), podem-se usar os pacotes server-only e client-only.

    server-only: Importar este pacote em um arquivo garante que ele só possa ser importado por outros Server Components. Uma tentativa de importá-lo em um Client Component resultará em um erro de build. Isso é ideal para arquivos que contêm lógica sensível, como acesso direto ao banco de dados.

client-only: De forma análoga, este pacote garante que um módulo só possa ser usado no lado do cliente.

## Capítulo 7: Estratégias de Data Fetching e Caching

No App Router, o data fetching foi simplificado e unificado. Os métodos getStaticProps e getServerSideProps foram preteridos em favor de uma abordagem mais granular e intuitiva, baseada no fetch nativo e no uso de async/await diretamente nos Server Components.

Essa mudança representa uma unificação do modelo mental: em vez de aprender APIs específicas do framework, os desenvolvedores usam padrões nativos do JavaScript. O controle sobre o caching torna-se mais explícito e granular, passando do nível da página para o nível da requisição de dados, permitindo otimizações de performance muito mais refinadas.

O fetch Estendido do Next.js: Caching e Revalidação

O Next.js estende a API fetch para permitir um controle fino sobre o caching de cada requisição no lado do servidor.

    Caching Padrão: Por padrão, o Next.js cacheia agressivamente os resultados de fetch em seu Data Cache persistente. Isso significa que, sem nenhuma configuração adicional, as chamadas fetch em um Server Component se comportam como getStaticProps, sendo executadas em tempo de build e cacheadas indefinidamente.
    TypeScript

// Comportamento padrão: cacheado para sempre (equivalente a 'force-cache')
const res = await fetch('https://...');

Desabilitando o Cache: Para dados que devem ser buscados a cada requisição (comportamento similar a getServerSideProps), usa-se a opção cache: 'no-store'.
TypeScript

const res = await fetch('https://...', { cache: 'no-store' });

Revalidação Baseada em Tempo (Incremental Static Regeneration - ISR): Para dados que podem ficar obsoletos, a opção next: { revalidate: seconds } instrui o Next.js a servir a versão em cache, mas a revalidar os dados em segundo plano se o tempo especificado tiver passado desde a última requisição. Isso oferece um excelente equilíbrio entre performance e atualização de dados.
TypeScript

// Servir do cache, mas revalidar a cada hora se houver requisições
const res = await fetch('https://...', { next: { revalidate: 3600 } });

Revalidação Sob Demanda: revalidateTag vs. revalidatePath

Para cenários onde os dados mudam em resposta a uma ação do usuário (ex: um post é criado), a revalidação sob demanda é essencial.

    revalidateTag(tag): Esta é a estratégia mais granular e recomendada. Primeiro, você "marca" suas chamadas fetch com uma ou mais tags.
    TypeScript

const res = await fetch('https://.../posts', { next: { tags: ['posts'] } });

Depois, em uma Server Action ou Route Handler, você pode invalidar todos os fetches que compartilham essa tag. Isso é ideal para quando uma mutação deve atualizar múltiplas visualizações (ex: a lista de posts e a home page).
TypeScript

// Em uma Server Action
import { revalidateTag } from 'next/cache';
revalidateTag('posts');

revalidatePath(path): Esta função invalida todos os dados associados a um caminho de rota específico. É uma abordagem mais ampla, útil quando uma ação tem um impacto localizado em uma única página.
TypeScript

// Em uma Server Action
import { revalidatePath } from 'next/cache';
revalidatePath('/blog');

Cache de Funções e Queries com unstable_cache

Quando o data fetching não utiliza fetch (por exemplo, ao usar um cliente de banco de dados como o do Supabase diretamente), o caching automático do Next.js não se aplica. Para esses casos, o Next.js fornece a função unstable_cache para cachear manualmente o resultado de qualquer função assíncrona.
TypeScript

import { unstable_cache } from 'next/cache';
import { db } from '@/lib/db'; // Exemplo de cliente de banco de dados

const getCachedUser = unstable_cache(
async (userId) => db.users.find(userId),
['user-details'], // Parte da chave do cache
{
tags: ['users', 'user:id'], // Tags para revalidação sob demanda
revalidate: 3600, // Revalidação baseada em tempo
}
);

// Uso dentro de um Server Component
const user = await getCachedUser(params.userId);

unstable_cache oferece o mesmo controle granular sobre tags e tempo de revalidação que o fetch estendido, aplicando-o a qualquer lógica de dados.

## Capítulo 8: Mutações de Dados com Server Actions

Server Actions são a maneira idiomática de executar mutações de dados no servidor no App Router. Elas eliminam a necessidade de criar manualmente endpoints de API para operações de escrita (CREATE, UPDATE, DELETE), simplificando drasticamente a arquitetura. Elas representam a evolução do padrão "Backend for Frontend" (BFF), integrando essa camada diretamente no framework. Em vez de construir uma API REST/GraphQL intermediária para o seu frontend, as Server Actions

tornam-se essa camada, reduzindo boilerplate, aumentando a segurança por padrão e co-localizando a lógica de mutação com os componentes que a invocam.

Criação e Invocação: Inline vs. Arquivos Dedicados

Uma Server Action é uma função assíncrona marcada com a diretiva "use server".

    Inline em Server Components: Para ações simples e específicas de um componente, elas podem ser definidas diretamente dentro dele. Isso é ótimo para co-localização da lógica.
    JavaScript

// app/page.tsx (Server Component)
export default function Page() {
async function createItem(formData: FormData) {
'use server';
// Lógica para criar o item...
}
return <form action={createItem}>...</form>;
}

Arquivos Dedicados: Para reutilização e para serem chamadas a partir de Client Components, as Server Actions devem ser definidas em um arquivo separado (ex: src/app/actions.ts) com a diretiva no topo do arquivo.
TypeScript

// src/app/actions.ts
'use server';
import { revalidatePath } from 'next/cache';

export async function createItem(formData: FormData) {
// Lógica de mutação...
revalidatePath('/');
}

As Server Actions são sempre invocadas via método POST, o que já fornece uma camada base de segurança.

Gerenciamento de Estado de Formulários: useActionState e useFormStatus

React 19, integrado ao Next.js 15, introduz hooks poderosos para gerenciar o estado de formulários que interagem com Server Actions.

    useActionState: (Anteriormente useFormState) Este hook é a principal ferramenta para gerenciar o estado de uma ação. Ele recebe a função da ação e um estado inicial, e retorna um novo estado, uma nova função de ação para passar ao formulário, e um booleano pending.
    JavaScript

'use client';
import { useActionState } from 'react';
import { submitAction } from '@/app/actions';

const initialState = { message: null };

export function MyForm() {
const [state, formAction, isPending] = useActionState(submitAction, initialState);

return (

<form action={formAction}>
{/_... inputs... _/}
<button type="submit" disabled={isPending}>
{isPending? 'Submitting...' : 'Submit'}
</button>
{state.message && <p>{state.message}</p>}
</form>
);
}

A Server Action correspondente recebe o estado anterior como primeiro argumento, permitindo retornar um novo estado com dados ou mensagens de erro.

useFormStatus: Este hook oferece uma maneira de acessar o estado de pending de um formulário a partir de um componente filho, sem precisar passar o estado via props. Isso é ideal para criar componentes de botão de submissão reutilizáveis que se desabilitam automaticamente durante o envio.
JavaScript

// components/ui/submit-button.tsx
'use client';
import { useFormStatus } from 'react-dom';

export function SubmitButton() {
const { pending } = useFormStatus();
return (
<button type="submit" disabled={pending}>
{pending? 'Saving...' : 'Save'}
</button>
);
}

Melhorando a UX com Atualizações Otimistas via useOptimistic

Para uma experiência de usuário instantânea, o hook useOptimistic permite atualizar a UI com o resultado esperado da ação antes mesmo de receber a resposta do servidor.
JavaScript

'use client';
import { useOptimistic } from 'react';
import { sendComment } from './actions';

export function Comments({ comments }) {
const [optimisticComments, addOptimisticComment] = useOptimistic(
comments,
(state, newComment) => [...state, { text: newComment, sending: true }]
);

return (

<div>
<form action={async (formData) => {
const text = formData.get('comment') as string;
addOptimisticComment(text);
await sendComment(text);
}}>
<input type="text" name="comment" />
<button type="submit">Send</button>
</form>
{optimisticComments.map((c, i) => (
<p key={i}>
{c.text}
{c.sending && <small> (Sending...)</small>}
</p>
))}
</div>
);
}

Neste exemplo, assim que o usuário envia o formulário, addOptimisticComment é chamado, e a UI é atualizada imediatamente com o novo comentário e um indicador de "Sending...". A ação real sendComment é executada em segundo plano. Quando ela termina, o React reconcilia o estado otimista com o estado real do servidor.

Tratamento de Erros Avançado: Retornando Erros de Validação e de API

Uma Server Action robusta deve ser capaz de retornar diferentes tipos de erro. O padrão é retornar um objeto de estado que pode conter tanto erros de validação de campos (ex: de uma biblioteca como Zod) quanto erros gerais de API/banco de dados.
TypeScript

// src/app/actions.ts
'use server';
import { z } from 'zod';

const schema = z.object({ name: z.string().min(3) });

export async function createItem(prevState: any, formData: FormData) {
const validatedFields = schema.safeParse({ name: formData.get('name') });

if (!validatedFields.success) {
return {
errors: validatedFields.error.flatten().fieldErrors,
message: 'Validation failed.',
};
}

try {
// Tenta inserir no banco de dados
await db.insert(validatedFields.data);
revalidatePath('/');
return { message: 'Item created successfully.' };
} catch (e) {
// Erro do banco de dados ou outra API
return { message: 'Database error: Failed to create item.' };
}
}

No lado do cliente, o componente que usa useActionState pode então inspecionar o objeto state para exibir mensagens de erro gerais ou específicas de cada campo, proporcionando um feedback claro ao usuário.

## Parte IV: Integração de Backend com Supabase

Supabase oferece uma suíte de ferramentas de backend como serviço (BaaS) construída sobre o PostgreSQL, fornecendo banco de dados, autenticação, armazenamento e funções serverless. Sua integração com o Next.js App Router, especialmente com o pacote @supabase/ssr, permite uma arquitetura full-stack coesa e segura.

## Capítulo 9: Estratégia Unificada de Cliente Supabase com @supabase/ssr

Para interagir com o Supabase em uma aplicação Next.js moderna, é crucial entender que o ambiente de execução (servidor ou cliente) dita como o cliente Supabase deve ser inicializado. O pacote @supabase/ssr foi projetado especificamente para gerenciar essa complexidade no App Router.

Configurando Clientes para Server Components, Client Components e Server Actions

É necessário criar diferentes "sabores" do cliente Supabase para cada contexto:

    Cliente para o Navegador (Client Components): Este cliente é usado em componentes marcados com "use client". Ele interage com as APIs do navegador para gerenciar a sessão.
    TypeScript

// src/lib/supabase/client.ts
import { createBrowserClient } from '@supabase/ssr'

export function createClient() {
return createBrowserClient(
process.env.NEXT_PUBLIC_SUPABASE_URL!,
process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)
}

Cliente para o Servidor (Server Components, Route Handlers, Server Actions): Este cliente é usado em código que roda exclusivamente no servidor. Ele é configurado para ler e escrever cookies, o que é essencial para o gerenciamento de sessão server-side.
TypeScript

// src/lib/supabase/server.ts
import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { cookies } from 'next/headers'

export function createClient() {
const cookieStore = cookies()

return createServerClient(
process.env.NEXT_PUBLIC_SUPABASE_URL!,
process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
{
cookies: {
get(name: string) {
return cookieStore.get(name)?.value
},
set(name: string, value: string, options: CookieOptions) {
cookieStore.set({ name, value,...options })
},
remove(name: string, options: CookieOptions) {
cookieStore.set({ name, value: '',...options })
},
},
}
)
}

Essa separação garante que a sessão do usuário seja mantida de forma consistente, seja a interação iniciada no cliente ou no servidor.

Gerenciamento Seguro de Variáveis de Ambiente

A segurança da integração com o Supabase depende do gerenciamento correto das chaves de API.

    Chaves Públicas (NEXT_PUBLIC_...):

        NEXT_PUBLIC_SUPABASE_URL: A URL do seu projeto Supabase.

        NEXT_PUBLIC_SUPABASE_ANON_KEY: A chave anônima (anon) pública.

        O prefixo NEXT_PUBLIC_ as expõe ao navegador. Isso é seguro porque a proteção dos dados não depende do segredo da chave, mas sim das Políticas de Row Level Security (RLS) configuradas no banco de dados. A chave anon apenas concede ao usuário o papel anon ou authenticated no PostgreSQL.

Chave Secreta (SERVICE_ROLE_KEY):

    SUPABASE_SERVICE_ROLE_KEY: Esta é uma chave secreta com privilégios de superusuário. Ela ignora todas as políticas de RLS e nunca deve ser exposta no lado do cliente. Seu uso é restrito a ambientes de servidor seguros (como Server Actions ou Route Handlers) para tarefas administrativas.

## Capítulo 10: Fluxos de Autenticação Robustos

Implementando Autenticação e Protegendo Rotas com Middleware

O Middleware do Next.js é o local ideal para centralizar a lógica de proteção de rotas. Ele intercepta as requisições antes que elas cheguem à página, permitindo verificar o status de autenticação do usuário.

O middleware.ts a seguir utiliza o cliente de servidor do @supabase/ssr para verificar a sessão do usuário e redirecioná-lo se necessário:
TypeScript

// src/middleware.ts
import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
let response = NextResponse.next({
request: { headers: request.headers },
})

const supabase = createServerClient(
process.env.NEXT*PUBLIC_SUPABASE_URL!,
process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
{ /*... implementação de cookies... \_/ }
)

const { data: { user } } = await supabase.auth.getUser()

// Se o usuário não estiver logado e tentar acessar uma rota protegida
if (!user && request.nextUrl.pathname.startsWith('/dashboard')) {
return NextResponse.redirect(new URL('/login', request.url))
}

return response
}

export const config = {
matcher: [
'/((?!_next/static|_next/image|favicon.ico).*)',
],
}

Este middleware garante que apenas usuários autenticados possam acessar as rotas sob /dashboard.

Análise Detalhada do Mecanismo de Refresh de Tokens

Um dos desafios da autenticação em um ambiente SSR como o do App Router é manter a sessão do usuário ativa. Os tokens de acesso JWT são de curta duração por segurança. Quando um expira, um novo precisa ser obtido usando o refresh_token de longa duração.

    O Problema: Server Components podem ler cookies, mas não podem escrevê-los de volta para o navegador. Se um Server Component detecta um token de acesso expirado, ele não pode, por si só, completar o ciclo de refresh e persistir a nova sessão para o cliente.

A Solução com Middleware: O middleware resolve esse problema de forma elegante.

    O middleware intercepta cada requisição ao servidor.

Ele cria um cliente Supabase que pode ler e escrever cookies.

A chamada await supabase.auth.getUser() é crucial. O cliente @supabase/ssr detecta se o token de acesso no cookie está expirado. Se estiver, ele usa o refresh_token (também no cookie) para fazer uma chamada segura ao servidor do Supabase e obter um novo par de access_token e refresh_token.

O cliente então usa a função set que fornecemos em sua configuração para atualizar o cookie na resposta (response) que será enviada de volta ao navegador.

        A resposta continua para o Server Component solicitado, agora com uma sessão válida.

Esse processo acontece de forma transparente, garantindo que a sessão do usuário seja mantida ativa sem interrupções, um pilar fundamental para uma boa experiência do usuário.

## Capítulo 11: Controle de Dados Avançado com Supabase

Implementando Políticas de Row Level Security (RLS) para Acesso Granular

A Row Level Security (RLS) é a principal camada de autorização do Supabase. Em vez de controlar o acesso a tabelas inteiras, a RLS permite definir regras de acesso para cada linha individualmente, com base em expressões SQL.

Para que a RLS funcione, ela deve primeiro ser habilitada na tabela:
SQL

ALTER TABLE posts ENABLE ROW LEVEL SECURITY;

A seguir, criam-se políticas para as operações (SELECT, INSERT, UPDATE, DELETE). Um exemplo clássico é permitir que um usuário modifique apenas seus próprios posts:
SQL

-- Permite que qualquer usuário autenticado leia todos os posts
CREATE POLICY "Users can read all posts"
ON posts FOR SELECT
TO authenticated
USING (true);

-- Permite que um usuário atualize apenas os posts que ele criou
CREATE POLICY "Users can update their own posts"
ON posts FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

    USING (auth.uid() = user_id): Esta cláusula atua como um filtro WHERE. Para operações SELECT ou UPDATE, ela garante que o usuário só possa "ver" ou operar em linhas que satisfaçam essa condição.

    WITH CHECK (auth.uid() = user_id): Esta cláusula é para INSERT e UPDATE. Ela garante que qualquer nova linha ou linha modificada deve satisfazer a condição para que a operação seja permitida.

    auth.uid(): Esta é uma função especial do Supabase que retorna o UUID do usuário autenticado que está fazendo a requisição.

Uso Estratégico da SUPABASE_SERVICE_ROLE_KEY para Tarefas Administrativas

Enquanto a RLS é usada para restringir o acesso do usuário, há cenários em que é necessário ignorar essas restrições. É para isso que serve a SUPABASE_SERVICE_ROLE_KEY. Esta chave concede acesso de superusuário ao banco de dados e deve ser usada com extrema cautela, exclusivamente em ambientes de servidor seguros.

Casos de uso para a service_role_key:

    Tarefas Administrativas: Uma Server Action acionada por um administrador para banir um usuário, o que pode exigir a modificação de registros pertencentes a outros usuários.

    Operações em Lote: Scripts de backend para migração de dados ou geração de relatórios que precisam acessar todas as linhas de uma tabela.

    Gatilhos e Funções Internas: Funções de banco de dados que precisam operar em dados de múltiplos usuários.

Para usar a chave de serviço, cria-se um cliente Supabase "admin" separado, garantindo que a chave nunca seja exposta no código do cliente:
TypeScript

// src/lib/supabase/admin.ts
import { createClient } from '@supabase/supabase-js'

// Este cliente deve ser usado APENAS no servidor
export function createAdminClient() {
return createClient(
process.env.NEXT_PUBLIC_SUPABASE_URL!,
process.env.SUPABASE_SERVICE_ROLE_KEY!,
{
auth: {
autoRefreshToken: false,
persistSession: false
}
}
)
}

Este cliente admin pode então ser usado dentro de uma Server Action para realizar uma tarefa privilegiada, como desativar a conta de um usuário:
TypeScript

// src/app/admin/actions.ts
'use server';
import { createAdminClient } from '@/lib/supabase/admin';

export async function disableUserAccount(userId: string) {
// Aqui, uma verificação de permissão do chamador (admin) seria essencial
const supabaseAdmin = createAdminClient();
const { error } = await supabaseAdmin
.from('users')
.update({ is_active: false })
.eq('id', userId);

if (error) {
// Tratar erro
}
}

## Capítulo 12: Operações Transacionais no Banco de Dados

Garantindo a Atomicidade com Funções PostgreSQL e rpc

Muitas operações de negócio exigem que múltiplos passos no banco de dados ocorram de forma atômica — ou todos são bem-sucedidos, ou todos falham. Isso é conhecido como uma transação. O cliente JavaScript do Supabase (supabase-js) não oferece uma API direta para agrupar múltiplas chamadas (insert, update) em uma única transação (BEGIN...COMMIT).

A abordagem idiomática e recomendada para resolver isso é mover a lógica transacional para dentro do próprio banco de dados, usando uma função PostgreSQL.

Dentro de uma função PostgreSQL (usando a linguagem plpgsql), você pode usar um bloco BEGIN...END para agrupar operações. Se qualquer operação dentro do bloco falhar, a transação inteira é revertida (rollback), garantindo a integridade dos dados.

Exemplo Prático de uma Transação Complexa em uma Server Action

Cenário: Um usuário compra um item. Isso requer duas operações atômicas: criar um registro de pedido na tabela orders e decrementar a quantidade de estoque na tabela products.

    Criar a Função PostgreSQL:
    Primeiro, defina a função no editor SQL do Supabase.
    SQL

-- /supabase/migrations/xxxx_create_purchase_item_function.sql
create or replace function purchase_item(
p_user_id uuid,
p_product_id int,
p_quantity int
)
returns int -- Retorna o ID do novo pedido
language plpgsql
as $$
declare
current_stock int;
order_id int;
begin
-- Bloqueia a linha do produto para evitar race conditions
select stock into current_stock from products where id = p_product_id for update;

if current_stock < p_quantity then
raise exception 'Not enough stock for product %', p_product_id;
end if;

-- Decrementa o estoque
update products
set stock = stock - p_quantity
where id = p_product_id;

-- Insere o novo pedido
insert into orders (user_id, product_id, quantity)
values (p_user_id, p_product_id, p_quantity)
returning id into order_id;

return order_id;
end;

$$
;

Chamar a Função via rpc em uma Server Action:
Agora, a Server Action se torna um simples orquestrador que chama essa função transacional.
TypeScript

// src/app/actions/purchase-actions.ts
'use server';
import { createClient } from '@/lib/supabase/server';

export async function handlePurchase(productId: number, quantity: number) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { error: 'User not authenticated' };
  }

  const { data, error } = await supabase.rpc('purchase_item', {
    p_user_id: user.id,
    p_product_id: productId,
    p_quantity: quantity,
  });

  if (error) {
    console.error('Transaction failed:', error);
    return { error: 'Purchase failed. Please try again.' };
  }

  revalidateTag('products'); // Revalida os dados de produtos
  return { success: true, orderId: data };
}

Essa arquitetura promove uma filosofia de "banco de dados inteligente". A lógica de negócio crítica, que exige integridade transacional, é colocada mais perto dos dados, executada com a performance e a robustez do PostgreSQL. A Server Action atua como uma camada de orquestração segura, validando a entrada e invocando a lógica poderosa do banco de dados, em vez de tentar reimplementá-la no backend da aplicação.

## Parte V: Gerenciamento de Estado e Validação

Esta parte aborda como gerenciar o estado da UI e garantir a integridade dos dados, duas tarefas essenciais em qualquer aplicação complexa. A escolha das ferramentas certas para essas tarefas impacta diretamente a performance, a manutenibilidade e a experiência do desenvolvedor.

## Capítulo 13: Gerenciamento de Estado Avançado: Zustand vs. React Context

Enquanto o React Context é a solução nativa do React para compartilhar estado, ele possui desvantagens de performance em aplicações complexas com estado que muda frequentemente. Zustand surge como uma alternativa popular e mais performática.

Análise de Performance: Como o Modelo de Subscrição do Zustand Evita Re-renders Desnecessários

A principal diferença de performance entre Zustand e React Context reside em como eles notificam os componentes sobre as mudanças de estado.

    React Context: Quando o valor de um Context.Provider muda, todos os componentes que consomem esse contexto (usando useContext) são re-renderizados, independentemente de se a parte específica do estado que eles utilizam mudou ou não. Em um estado global grande com múltiplas propriedades, uma mudança em uma única propriedade pode desencadear uma cascata de re-renderizações desnecessárias por toda a aplicação.

JavaScript

// Todos os componentes que usam useUserContext irão re-renderizar se `theme` OU `user` mudar.
const { user, theme } = useContext(UserContext);

Zustand: Opera com um modelo de subscrição seletiva. Os componentes se inscrevem em "fatias" específicas do estado usando uma função seletora. Um componente só será re-renderizado se o valor retornado por seu seletor específico mudar (usando uma comparação de igualdade estrita ===). Isso isola as atualizações de estado e previne re-renderizações em componentes que não são afetados pela mudança.

JavaScript

// Este componente só re-renderizará se `state.user.name` mudar.
const userName = useUserStore(state => state.user.name);

// Este componente só re-renderizará se `state.theme` mudar.
const theme = useUserStore(state => state.theme);

Essa diferença é crucial. Zustand evita o "problema do re-render em cascata" do Context, tornando-o uma escolha superior para gerenciar estado global que é atualizado com frequência, como notificações, estado de formulários complexos ou dados em tempo real.

Quando Usar React Context no App Router: Um Guia Prático

Apesar da superioridade de performance do Zustand para estado dinâmico, o React Context ainda tem seu lugar no App Router, principalmente como um mecanismo de injeção de dependência para dados que mudam com pouca ou nenhuma frequência.

Casos de uso ideais para o React Context:

    Gerenciamento de Tema: Fornecer o tema atual (claro/escuro) para componentes aninhados.

Estado de Autenticação: Compartilhar informações do usuário logado, que geralmente são estáticas durante uma sessão.

Configurações de Localização (i18n): Disponibilizar o idioma atual e as traduções para toda a aplicação.

Compartilhamento de Instâncias: Como visto no blog de TkDodo, o Context pode ser usado para fornecer uma instância de um store Zustand para um subconjunto da árvore de componentes, permitindo stores não-globais e reutilizáveis.

Para usar o Context no App Router, o Provider deve ser um Client Component ('use client'). No entanto, ele pode (e deve) envolver Server Components passados como children, sem forçar toda a árvore de componentes a se tornar cliente. Isso permite que a aplicação continue a se beneficiar da renderização no servidor enquanto compartilha estado no lado do cliente.

## Capítulo 14: Garantindo a Integridade dos Dados com Zod

Zod é uma biblioteca de declaração e validação de esquemas "TypeScript-first" que se tornou o padrão de fato para garantir a integridade dos dados em aplicações TypeScript modernas.

Definição de Esquemas e Validação em Client e Server

A beleza do Zod reside na sua capacidade de definir um esquema de validação em um único local e reutilizá-lo em toda a stack.

    Definição do Esquema: Cria-se um esquema em um arquivo compartilhado (ex: src/lib/schemas.ts) que descreve a forma dos dados e suas regras de validação (tipos, comprimentos mínimos/máximos, formatos, etc.).
    TypeScript

// src/lib/schemas.ts
import { z } from 'zod';

export const SignUpSchema = z.object({
  email: z.string().email({ message: "Por favor, insira um e-mail válido." }),
  password: z.string().min(8, { message: "A senha deve ter pelo menos 8 caracteres." }),
});

Validação no Servidor: Dentro de uma Server Action, o mesmo esquema é usado para validar os dados recebidos do formulário antes de qualquer processamento. O método safeParse é preferível, pois não lança uma exceção em caso de falha, retornando um objeto com o status do sucesso e os erros.
TypeScript

// src/app/actions.ts
'use server';
import { SignUpSchema } from '@/lib/schemas';

export async function signUpAction(prevState: any, formData: FormData) {
  const validatedFields = SignUpSchema.safeParse(
    Object.fromEntries(formData.entries())
  );

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
    };
  }
  //... lógica de cadastro...
}

Validação no Cliente: O mesmo esquema pode ser importado em um Client Component para fornecer feedback de validação instantâneo ao usuário, melhorando a experiência do usuário sem esperar por uma ida e volta ao servidor.

A Mágica da Inferência de Tipos: Uma Única Fonte de Verdade

A característica mais poderosa do Zod em um ambiente TypeScript é a inferência de tipos. Usando z.infer, você pode gerar um tipo TypeScript estático diretamente a partir do seu esquema de validação em tempo de execução.
TypeScript

// src/lib/schemas.ts
import { z } from 'zod';

export const SignUpSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

// Inferindo o tipo TypeScript a partir do esquema Zod
export type SignUpFormState = z.infer<typeof SignUpSchema>;
// SignUpFormState é agora equivalente a:
// {
//   email: string;
//   password: string;
// }

Isso cria uma única fonte de verdade para a forma dos seus dados. Você não precisa mais manter uma interface ou type TypeScript e um objeto de validação separados, que podem facilmente ficar dessincronizados. O esquema Zod se torna o contrato de dados, e qualquer alteração nele é automaticamente refletida nos tipos estáticos da sua aplicação, garantindo consistência e segurança de ponta a ponta.

Essa abordagem transcende a simples validação. Zod se torna a linguagem de contrato da aplicação, definindo e garantindo a forma e as regras dos dados que fluem através das fronteiras do sistema (cliente ↔ servidor, servidor ↔ banco de dados). Isso resulta em uma aplicação mais robusta, com menos bugs e mais fácil de manter.

## Parte VI: Segurança e Confiabilidade

A segurança não é uma funcionalidade, mas uma propriedade fundamental de qualquer aplicação robusta. Nesta seção, abordamos a segurança de forma holística, desde a configuração de baixo nível dos cabeçalhos HTTP até a lógica de autorização granular dentro das Server Actions, com base nas diretrizes do OWASP Top 10.

## Capítulo 15: Fortificando sua Aplicação Contra Ameaças (OWASP Top 10)

O OWASP Top 10 é um documento de conscientização que lista os riscos de segurança mais críticos para aplicações web. A stack Next.js/Supabase oferece mitigações robustas para muitas dessas ameaças por padrão, mas a vigilância do desenvolvedor continua sendo essencial.

Prevenção de Injeção (SQL, XSS) - A03:2021

    SQL Injection: Esta vulnerabilidade ocorre quando a entrada do usuário é concatenada diretamente em uma query SQL, permitindo que um atacante manipule a lógica da query. Na nossa stack, o risco é mitigado de várias formas:

    Uso de Clientes de Biblioteca: O cliente JavaScript do Supabase não constrói queries SQL por concatenação de strings. Ele usa chamadas parametrizadas para o PostgREST, que por sua vez constrói queries seguras.

    Server Actions como Abstração: As Server Actions adicionam uma camada de abstração. O desenvolvedor interage com funções e objetos, não com strings SQL, tornando a injeção direta muito mais difícil.

    Funções RPC para Lógica Complexa: Como discutido, a lógica complexa é encapsulada em funções PostgreSQL, que usam parâmetros seguros, eliminando a superfície de ataque.

Cross-Site Scripting (XSS): Ocorre quando a entrada do usuário é renderizada na página sem o devido escape, permitindo a execução de scripts maliciosos no navegador de outros usuários.

    Mitigação por Padrão do React: O React, por padrão, escapa todo o conteúdo renderizado em JSX. Isso significa que se uma string contendo <script>alert('XSS')</script> for renderizada, o usuário verá o texto literal, e não a execução do script.

    Ponto de Atenção: A única maneira de introduzir uma vulnerabilidade de XSS deliberadamente é usando a prop dangerouslySetInnerHTML. Esta prop deve ser usada com extrema cautela e apenas com conteúdo que foi previamente sanitizado no servidor usando uma biblioteca como a DOMPurify.

Falhas de Controle de Acesso - A01:2021

Esta é a vulnerabilidade número um na lista do OWASP 2021 e a mais crítica a ser abordada em nossa arquitetura. Ela ocorre quando um usuário consegue acessar dados ou executar ações para as quais não tem permissão. A mitigação eficaz requer uma abordagem em duas camadas:

    Controle de Acesso a Rotas (Nível de Página): Implementado através do middleware do Next.js. Como visto no Capítulo 10, o middleware verifica se um usuário está autenticado antes de permitir o acesso a rotas protegidas (ex: /dashboard). Isso impede que usuários anônimos acessem páginas inteiras.

Controle de Acesso a Dados (Nível de Linha): Implementado através das Políticas de Row Level Security (RLS) do Supabase. Mesmo que um usuário esteja autenticado e acesse /dashboard, a RLS garante que ele só possa ver e modificar os dados que lhe pertencem (ex: WHERE user_id = auth.uid()). Esta é a defesa mais importante contra falhas de autorização em nível de objeto (BOLA - Broken Object Level Authorization).

Configuração Correta de Cabeçalhos de Segurança HTTP

Cabeçalhos de segurança HTTP são uma linha de defesa crucial, instruindo o navegador a adotar comportamentos mais seguros. Eles devem ser implementados em um middleware do Next.js para serem aplicados a todas as respostas.

    Strict-Transport-Security (HSTS): Força o navegador a se comunicar com o servidor apenas via HTTPS, prevenindo ataques de SSL-stripping. Strict-Transport-Security: max-age=31536000; includeSubDomains; preload.

X-Frame-Options: Previne ataques de clickjacking, onde seu site é embutido em um <iframe> malicioso. A configuração mais segura é DENY.

X-Content-Type-Options: Com o valor nosniff, impede que o navegador tente "adivinhar" o tipo de conteúdo de um recurso, o que pode levar a vulnerabilidades de XSS.

Content-Security-Policy (CSP): É o cabeçalho mais poderoso e complexo. Ele define uma lista de permissões de fontes de conteúdo (scripts, estilos, imagens) que o navegador pode carregar. Uma política restritiva pode mitigar drasticamente os ataques de XSS e injeção de dados. Exemplo: default-src 'self'; script-src 'self' 'unsafe-inline';.

## Capítulo 16: Segurança Aprofundada em Server Actions

Análise do Mecanismo de Proteção CSRF Embutido

Cross-Site Request Forgery (CSRF) é um ataque onde um site malicioso engana o navegador de um usuário autenticado para que ele envie uma requisição indesejada para outro site onde o usuário tem uma sessão ativa. O Next.js 14+ com Server Actions oferece proteção robusta e embutida contra CSRF.

O mecanismo de proteção é multifacetado:

    Método POST Obrigatório: Server Actions só podem ser invocadas via método HTTP POST. Requisições

GET, que são mais fáceis de forjar, não podem acionar uma ação.

Cookies SameSite=Lax: Os navegadores modernos usam SameSite=Lax como padrão para cookies. Isso significa que o cookie de sessão não será enviado em requisições cross-site iniciadas por navegação (como clicar em um link), o que já mitiga a maioria dos ataques CSRF tradicionais.

Verificação de Origin vs. Host: Como camada de proteção adicional e mais forte, o Next.js compara o cabeçalho Origin da requisição com o cabeçalho Host do servidor (ou X-Forwarded-Host atrás de um proxy). Se os domínios não corresponderem, a ação é rejeitada. Isso funciona de forma semelhante a um token anti-CSRF, garantindo que a requisição se origine da própria aplicação.

Padrões de Autorização para Ações

É crucial entender a diferença entre autenticação (saber quem o usuário é) e autorização (saber o que o usuário tem permissão para fazer). Uma falha comum é verificar apenas se o usuário está logado, mas não se ele tem as permissões necessárias para a ação que está tentando executar.

Cada Server Action deve ser responsável por sua própria autorização.
TypeScript

'use server';
import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

export async function deletePost(postId: string) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  // 1. Autenticação: O usuário está logado?
  if (!user) {
    throw new Error('Authentication required');
  }

  // 2. Autorização: Este usuário é o dono do post?
  const { data: post, error: fetchError } = await supabase
   .from('posts')
   .select('user_id')
   .eq('id', postId)
   .single();

  if (fetchError ||!post |
| post.user_id!== user.id) {
    throw new Error('Unauthorized action');
  }

  // 3. Execução: Se a autorização passar, execute a mutação.
  const { error: deleteError } = await supabase
   .from('posts')
   .delete()
   .eq('id', postId);

  if (deleteError) {
    throw new Error('Failed to delete post');
  }

  revalidatePath('/dashboard');
}

Este padrão garante que cada mutação seja explicitamente verificada contra as permissões do usuário, prevenindo vulnerabilidades de Broken Function Level Authorization (A05:2021) e Broken Object Level Authorization (BOLA).

## Capítulo 17: Estratégias de Testes Abrangentes

Testar uma aplicação moderna com uma arquitetura que abrange servidor e cliente, como a do App Router, exige uma estratégia adaptada. A abordagem tradicional de testes unitários isolados enfrenta desafios, tornando os testes de integração e end-to-end mais importantes do que nunca.

Testes Unitários e de Componentes com Vitest e React Testing Library

Para a base da pirâmide de testes, Vitest e React Testing Library (RTL) formam uma dupla poderosa para testar lógica pura e componentes de UI isolados.

    Configuração: A configuração do Vitest para um projeto Next.js envolve a instalação de pacotes como @vitejs/plugin-react e jsdom (para simular um ambiente de navegador), e a configuração do arquivo vitest.config.ts.

O que testar:

    Funções Puras: Toda a lógica em src/utils/ e a maior parte da lógica em src/lib/ (que não depende de APIs externas) são candidatas perfeitas para testes unitários com Vitest.

    Componentes de UI Puros: Componentes em src/components/ui/ que recebem props e renderizam UI sem lógica de negócio complexa podem ser testados com RTL para garantir que renderizam corretamente e respondem a interações básicas.

A tabela a seguir esclarece o papel de cada ferramenta:

Ferramenta/ Tipo de Teste/Propósito Principal/ Exemplo de Uso
Vitest/ Test Runner/ Executar testes, fornecer asserções (expect) e utilitários de mock (vi.mock)/ Testar se uma função de formatação em utils/ retorna o valor esperado.

React Testing Library/ Biblioteca de Teste de UI/ Renderizar componentes React em um ambiente de teste e interagir com eles como um usuário faria/ Testar se um componente <Button> fica desabilitado quando a prop disabled é true.

Playwright/ Framework E2E/ Controlar um navegador real para simular fluxos de usuário completos de ponta a ponta/ Testar o fluxo de login, desde o preenchimento do formulário até o redirecionamento para o dashboard.


Mockando Server Actions para Simular Sucesso e Erro

Testar o fluxo de login, desde o preenchimento do formulário até o redirecionamento para o dashboard.

Testar componentes que invocam Server Actions requer mockar a ação para isolar o componente da lógica do servidor. O vi.mock do Vitest é a ferramenta para isso.

Exemplo de teste para um formulário de login:
TypeScript

// src/components/features/auth/LoginForm.test.tsx
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import { LoginForm } from './LoginForm';

// Mocka o módulo que contém a Server Action
vi.mock('@/app/actions/auth-actions', () => ({
  loginAction: vi.fn(),
}));

// Importa a ação mockada
import { loginAction } from '@/app/actions/auth-actions';

describe('LoginForm', () => {
  it('should display success message on successful submission', async () => {
    // Configura o mock para retornar um estado de sucesso
    (loginAction as vi.Mock).mockResolvedValue({ message: 'Login successful!' });

    render(<LoginForm />);

    await userEvent.type(screen.getByLabelText(/email/i), 'test@example.com');
    await userEvent.type(screen.getByLabelText(/password/i), 'password123');
    await userEvent.click(screen.getByRole('button', { name: /log in/i }));

    // Verifica se a mensagem de sucesso é exibida
    expect(await screen.findByText('Login successful!')).toBeInTheDocument();
  });

  it('should display error message on failed submission', async () => {
    // Configura o mock para retornar um estado de erro
    (loginAction as vi.Mock).mockResolvedValue({ error: 'Invalid credentials' });

    render(<LoginForm />);

    await userEvent.click(screen.getByRole('button', { name: /log in/i }));

    // Verifica se a mensagem de erro é exibida
    expect(await screen.findByText('Invalid credentials')).toBeInTheDocument();
  });
});

Este padrão permite testar completamente a reatividade da UI do componente em resposta a diferentes resultados da Server Action, sem executar a lógica real do servidor.

Testes End-to-End com Playwright: Simulando Fluxos de Autenticação Complexos

Testes End-to-End (E2E) são cruciais para validar os fluxos de usuário mais importantes. Playwright é uma ferramenta moderna e poderosa da Microsoft para isso.

Um grande desafio em testes E2E é a lentidão causada pela necessidade de autenticar o usuário a cada teste. A solução é a estratégia de cache de sessão:

    Criar um teste de setup (auth.setup.ts): Este teste especial executa o fluxo de login uma única vez.

    Salvar o Estado da Sessão: Após o login bem-sucedido, ele salva o estado de autenticação (cookies, localStorage) em um arquivo JSON.

    Configurar Testes de Features: Os outros testes E2E são configurados no playwright.config.ts para dependerem do teste de setup e para carregar o estado de autenticação do arquivo JSON antes de executarem.

Isso faz com que cada teste de feature comece com o navegador já em um estado autenticado, pulando o demorado processo de login e acelerando drasticamente a execução da suíte de testes.

A arquitetura do App Router, fortemente acoplada ao ambiente Next.js, desafia os paradigmas tradicionais de teste. Testar componentes que usam hooks como useActionState ou Server Components assíncronos em um ambiente de teste unitário pode ser problemático ou não suportado. Isso leva a uma reavaliação da pirâmide de testes, onde testes de integração com ferramentas como o Playwright se tornam mais valiosos para validar a interação correta entre as diferentes partes do sistema, complementando os testes unitários focados na lógica pura.

## Parte VII: Otimização de Performance e Recomendações Finais

A performance não é um recurso, mas a base da experiência do usuário. Uma aplicação rápida retém usuários, melhora o ranking em mecanismos de busca e transmite uma sensação de qualidade e profissionalismo. Nesta seção final, abordamos otimizações de ponta a ponta e consolidamos as melhores práticas para o futuro.

## Capítulo 18: Otimização de Performance de Ponta a Ponta

Maximizando a Velocidade de Carregamento com next/image e next/font

O Next.js oferece componentes otimizados que resolvem dois dos maiores gargalos de performance da web: imagens e fontes.

    next/image: Este componente é uma solução completa para otimização de imagens.

        Redimensionamento e Formatos Modernos: Automaticamente redimensiona imagens para os tamanhos necessários e as serve em formatos eficientes como WebP, o que pode reduzir o tamanho do arquivo em até 90% em comparação com PNGs ou JPEGs tradicionais.

Lazy Loading por Padrão: Imagens são carregadas apenas quando entram na viewport do usuário, economizando largura de banda e acelerando o carregamento inicial da página.

Otimização do LCP: Para imagens críticas que aparecem "above the fold" (na primeira dobra da página), como um banner de herói, a prop priority (que define loading="eager" e fetchpriority="high") deve ser usada. Isso instrui o navegador a carregar essa imagem com alta prioridade, melhorando significativamente a métrica de Largest Contentful Paint (LCP).

Prevenção de CLS: O componente next/image exige dimensões (width e height), o que permite ao navegador reservar o espaço para a imagem antes que ela seja carregada, prevenindo o Cumulative Layout Shift (CLS) — o irritante "salto" de conteúdo durante o carregamento.

next/font: Este módulo otimiza o carregamento de fontes, um fator muitas vezes negligenciado na performance.

    Auto-hospedagem: Seja usando Google Fonts ou fontes locais, next/font automaticamente baixa os arquivos de fonte em tempo de build e os hospeda junto com seus outros ativos estáticos. Isso elimina requisições de rede externas para servidores de fontes (como o do Google), melhorando a privacidade e a performance.

Prevenção de CLS: O módulo otimiza o font-display e outras propriedades CSS para garantir que não haja mudança de layout (CLS) quando a fonte é carregada.

Estratégias de Code-Splitting e Lazy Loading no App Router

    Code-Splitting por Rota: O App Router do Next.js implementa o code-splitting automático em nível de rota. Isso significa que o JavaScript necessário para uma página só é carregado quando o usuário navega para ela, mantendo o bundle inicial o menor possível.

    Lazy Loading de Client Components com next/dynamic: Para componentes pesados que não são essenciais para a renderização inicial da página (ex: um modal de edição, um mapa interativo, um editor de texto rico), o next/dynamic pode ser usado para carregá-los de forma preguiçosa (lazy load).
    JavaScript

import dynamic from 'next/dynamic';

const HeavyComponent = dynamic(() => import('@/components/heavy-component'), {
  loading: () => <p>Loading...</p>,
  ssr: false // Opcional: desabilita a renderização no servidor se o componente for puramente de cliente
});

export default function Page() {
  // HeavyComponent só será carregado quando for renderizado
  return <div>... <HeavyComponent />...</div>;
}

Isso pode reduzir significativamente o tamanho do bundle de JavaScript inicial, melhorando o tempo de interatividade da página.

## Capítulo 19: Conclusões e Práticas para o Futuro

Resumo das Melhores Práticas e Arquitetura Recomendada

Este relatório detalhou uma abordagem abrangente para a construção de aplicações web modernas usando Next.js 15, Supabase e um ecossistema de ferramentas de ponta. As conclusões e práticas-chave podem ser resumidas em quatro pilares:

    Arquitetura Intencional: A estrutura do projeto não é arbitrária. A separação em src/, a organização de rotas no app/, a divisão de componentes em ui/, layout/ e features/, e a distinção entre lib/ e utils/ são manifestações de princípios de design de software que promovem a manutenibilidade, escalabilidade e clareza.

    Segurança em Camadas: A segurança robusta é alcançada através de múltiplas camadas de defesa. Isso inclui a proteção de rotas via middleware do Next.js, o controle de acesso a dados em nível de linha com RLS do Supabase, a proteção CSRF automática das Server Actions e a configuração correta de cabeçalhos de segurança HTTP. A autorização explícita em cada Server Action é a cola que une essas camadas.

    Performance por Padrão: A arquitetura do App Router, com Server Components como padrão, otimiza a performance ao minimizar o JavaScript do cliente. Ferramentas como next/image, next/font, e as estratégias granulares de caching e revalidação de dados permitem um controle fino para extrair o máximo de velocidade da aplicação.

    Propriedade da UI e do Contrato de Dados: A combinação de Radix (para comportamento acessível), Tailwind (para estilização) e Shadcn (para implementação) representa uma mudança de paradigma de "consumir" para "possuir" os componentes da UI. Da mesma forma, o uso do Zod como uma única fonte de verdade para esquemas e tipos estabelece um contrato de dados robusto que permeia toda a aplicação, do cliente ao banco de dados.
$$
