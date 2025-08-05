# Plano de Migração para Microserviços - Prazo Zero

## 📋 Visão Geral

Este documento detalha o plano estruturado para migrar a aplicação monolítica Next.js para uma arquitetura de microserviços, começando pelo serviço de autenticação.

## 🎯 Objetivos Principais

- Extrair a funcionalidade de autenticação do monólito Next.js
- Implementar um microserviço de autenticação usando Fastify + Better Auth
- Manter compatibilidade com a implementação atual
- Estabelecer base sólida para futuros microserviços

## 📐 Arquitetura Planejada

### Estrutura de Microserviços

```
prazo-zero/
├── services/
│   ├── auth-service/          # Microserviço de Autenticação (Fastify)
│   ├── product-service/       # Futuro: Gerenciamento de Produtos
│   └── notification-service/  # Futuro: Notificações e Alertas
├── gateway/                   # Futuro: API Gateway
└── frontend/                  # Next.js (apenas frontend)
```

## 🔐 Fase 1: Microserviço de Autenticação

### 📁 Estrutura do Auth Service

```
services/auth-service/
├── src/
│   ├── app.ts                    # Configuração principal do Fastify
│   ├── server.ts                 # Inicialização do servidor
│   ├── config/
│   │   ├── index.ts             # Configurações centralizadas
│   │   ├── database.ts          # Config PostgreSQL
│   │   ├── redis.ts             # Config Redis (sessões)
│   │   └── auth.ts              # Config Better Auth
│   ├── controllers/
│   │   ├── auth.controller.ts   # Handlers de autenticação
│   │   └── health.controller.ts # Health checks
│   ├── middlewares/
│   │   ├── cors.ts              # CORS middleware
│   │   ├── rate-limit.ts        # Rate limiting
│   │   └── security.ts          # Headers de segurança
│   ├── routes/
│   │   ├── auth.routes.ts       # Rotas de autenticação
│   │   └── health.routes.ts     # Rotas de health check
│   ├── services/
│   │   ├── email.service.ts     # Serviço de email (Resend)
│   │   └── session.service.ts   # Gerenciamento de sessões
│   ├── types/
│   │   ├── auth.types.ts        # Tipos de autenticação
│   │   └── common.types.ts      # Tipos comuns
│   └── utils/
│       ├── logger.ts            # Sistema de logs
│       └── validation.ts        # Validações Zod
├── Dockerfile
├── package.json
├── tsconfig.json
└── README.md
```

### 🛠️ Stack Tecnológico

- **Runtime**: Node.js 20+
- **Framework**: Fastify 5.4.0
- **Autenticação**: Better Auth
- **Database**: PostgreSQL (compartilhado)
- **Cache/Sessões**: Redis
- **Email**: Resend
- **Validação**: Zod
- **Logs**: Pino (integrado ao Fastify)
- **Container**: Docker

### 🔌 APIs Principais

```
GET  /health              # Health check
GET  /health/ready        # Readiness check

POST /auth/sign-in        # Login com email/senha
POST /auth/sign-up        # Registro (se habilitado)
POST /auth/magic-link     # Envio de magic link
POST /auth/verify-otp     # Verificação OTP
POST /auth/sign-out       # Logout
GET  /auth/session        # Verificação de sessão
POST /auth/refresh        # Refresh token

# OAuth
GET  /auth/google         # Iniciar OAuth Google
GET  /auth/google/callback # Callback OAuth Google
```

### 🐳 Docker & Orquestração

```yaml
# docker-compose.microservices.yml
version: "3.8"
services:
  auth-service:
    build: ./services/auth-service
    ports:
      - "3001:3001"
    environment:
      - NODE_ENV=development
      - DATABASE_URL=${DATABASE_URL}
      - REDIS_URL=${REDIS_URL}
    depends_on:
      - postgres
      - redis

  redis:
    image: redis:7-alpine
    command: redis-server --appendonly yes
    volumes:
      - redis_data:/data

  frontend:
    build: .
    ports:
      - "3000:3000"
    environment:
      - AUTH_SERVICE_URL=http://auth-service:3001
    depends_on:
      - auth-service
```

## 📝 Status de Implementação

### ✅ Concluído

- [ ] Nenhuma tarefa concluída ainda

### 🔄 Em Progresso

- [ ] Nenhuma tarefa em progresso

### 📋 Pendente

#### Fase 1.1: Setup Inicial

- [ ] Criar estrutura base do auth-service
- [ ] Configurar Fastify com TypeScript
- [ ] Setup Docker para o serviço
- [ ] Configurar PostgreSQL compartilhado
- [ ] Setup Redis para sessões
- [ ] Implementar health checks básicos

#### Fase 1.2: Migração Better Auth

- [ ] Migrar configuração Better Auth para Fastify
- [ ] Implementar rotas de autenticação
- [ ] Configurar Magic Link com Resend
- [ ] Implementar OTP via email
- [ ] Setup OAuth Google
- [ ] Implementar middlewares de segurança

#### Fase 1.3: Integração Frontend

- [ ] Atualizar auth-client para apontar para microserviço
- [ ] Ajustar middleware do Next.js
- [ ] Testar fluxos de autenticação
- [ ] Implementar fallback/retry logic

#### Fase 1.4: Testes e Monitoramento

- [ ] Implementar testes unitários
- [ ] Configurar logs estruturados
- [ ] Setup métricas de performance
- [ ] Documentar APIs (OpenAPI/Swagger)

#### Fase 1.5: Deploy e Validação

- [ ] Deploy em ambiente de desenvolvimento
- [ ] Testes end-to-end
- [ ] Validação de performance
- [ ] Documentação final

## 🔧 Configurações Necessárias

### Variáveis de Ambiente - Auth Service

```env
# Servidor
NODE_ENV=development
PORT=3001
HOST=0.0.0.0

# Database
DATABASE_URL=postgresql://postgres:password@postgres:5432/prazo_zero

# Redis
REDIS_URL=redis://redis:6379

# Better Auth
BETTER_AUTH_SECRET=seu-secret-aqui
BETTER_AUTH_URL=http://localhost:3001

# OAuth
GOOGLE_CLIENT_ID=seu-google-client-id
GOOGLE_CLIENT_SECRET=seu-google-client-secret

# Email
RESEND_API_KEY=seu-resend-api-key

# Security
CORS_ORIGINS=http://localhost:3000,https://prazozero.com.br
```

### Variáveis de Ambiente - Frontend

```env
# Auth Service
AUTH_SERVICE_URL=http://localhost:3001
NEXT_PUBLIC_AUTH_SERVICE_URL=http://localhost:3001
```

## 🚀 Próximas Fases (Futuro)

### Fase 2: API Gateway

- Implementar gateway centralizado (Kong/Nginx)
- Roteamento inteligente
- Rate limiting global
- Autenticação centralizada

### Fase 3: Microserviço de Produtos

- Extrair lógica de produtos do monólito
- CRUD de produtos
- Gerenciamento de categorias
- Notificações de vencimento

### Fase 4: Microserviço de Notificações

- Sistema de alertas
- Emails automáticos
- Notificações push
- Templates de email

## 📊 Métricas de Sucesso

- [ ] Auth service responde em < 100ms (p95)
- [ ] 99.9% de disponibilidade
- [ ] Zero perda de sessões durante migração
- [ ] Compatibilidade 100% com frontend atual
- [ ] Redução de 50% no tempo de build do frontend

## 🔍 Riscos e Mitigações

### Riscos Identificados

1. **Inconsistência de sessões**: Migração pode quebrar sessões ativas
2. **Latência de rede**: Comunicação entre serviços adiciona latência
3. **Complexidade operacional**: Mais serviços para monitorar

### Mitigações

1. **Migração gradual**: Implementar feature flags para rollback
2. **Cache local**: Implementar cache de sessões no frontend
3. **Monitoramento**: Setup completo de observabilidade desde o início

## 📚 Recursos e Documentação

- [Fastify Documentation](https://www.fastify.io/docs/)
- [Better Auth Docs](https://www.better-auth.com/docs)
- [Docker Compose Reference](https://docs.docker.com/compose/)
- [PostgreSQL Best Practices](https://wiki.postgresql.org/wiki/Main_Page)

---

**Última atualização**: 4 de agosto de 2025
**Responsável**: Gustavo Mueller
**Status**: 📋 Planejamento Inicial
