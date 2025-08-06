# Database Service - Prazo Zero

Microserviço responsável pelo gerenciamento de dados do projeto Prazo Zero, substituindo a dependência do Supabase por conexão direta ao PostgreSQL com funcionalidades de tempo real via WebSocket.

## 🚀 Funcionalidades

- **CRUD de Produtos**: Operações completas para produtos e produtos_info
- **Logs de Auditoria**: Registro automático de todas as mudanças
- **WebSocket em Tempo Real**: Notificações instantâneas de mudanças
- **API REST**: Endpoints bem documentados e validados com Zod
- **Health Checks**: Monitoramento de saúde do serviço
- **Rate Limiting**: Proteção contra abuso de API

## 📋 Requisitos

- Node.js 18+
- PostgreSQL 12+
- pnpm (recomendado)

## 🛠️ Instalação

```bash
# Instalar dependências
pnpm install

# Configurar variáveis de ambiente
cp .env.example .env
# Editar .env com suas configurações

# Executar triggers SQL no banco
psql -d your_database -f sql/triggers.sql

# Rodar em desenvolvimento
pnpm dev

# Build para produção
pnpm build
pnpm start
```

## 🐳 Docker

```bash
# Build da imagem
pnpm run docker:build

# Executar container
pnpm run docker:run

# Com Docker Compose (no root do projeto)
docker-compose -f docker-compose.microservices.yml up database-service
```

## 📡 API Endpoints

### Produtos

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | `/api/products` | Listar todos os produtos |
| GET | `/api/products/:id` | Buscar produto por ID |
| GET | `/api/products/ean/:ean` | Buscar produtos por EAN |
| GET | `/api/products/near-expiration?days=14` | Produtos próximos ao vencimento |
| GET | `/api/products/expired` | Produtos vencidos |
| POST | `/api/products` | Criar novo produto |
| PUT | `/api/products/:id` | Atualizar produto |
| DELETE | `/api/products/:id` | Deletar produto |

### Health & Status

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | `/health` | Health check básico |
| GET | `/status` | Status detalhado com DB |
| GET | `/api/websocket/stats` | Estatísticas WebSocket |

### WebSocket

```javascript
// Conectar ao WebSocket
const ws = new WebSocket('ws://localhost:3002/ws');

// Inscrever-se em mudanças de produtos
ws.send(JSON.stringify({
  type: 'subscription',
  data: {
    subscribe: {
      table: 'produtos',
      events: ['INSERT', 'UPDATE', 'DELETE']
    }
  }
}));

// Receber notificações
ws.onmessage = (event) => {
  const message = JSON.parse(event.data);
  if (message.type === 'product_change') {
    console.log('Produto alterado:', message);
  }
};
```

## 🔧 Configuração

### Variáveis de Ambiente

```bash
NODE_ENV=development
PORT=3002
DATABASE_URL=postgresql://user:password@localhost:5432/prazo_zero
CORS_ORIGIN=http://localhost:3000
LOG_LEVEL=info
```

### Estrutura do Banco

O serviço espera as seguintes tabelas no schema `loja`:

- `produtos` - Dados dos produtos
- `produtos_info` - Informações dos produtos (EAN, nome, peso)
- `produtos_logs` - Logs de auditoria

## 🧪 Testes

```bash
# Executar testes
pnpm test

# Testes em modo watch
pnpm test:watch

# Coverage
pnpm test:coverage
```

## 📊 Monitoramento

- **Health Check**: `GET /health`
- **Logs**: Usando Fastify logger
- **Métricas**: WebSocket connections, DB status

## 🔒 Segurança

- Helmet para headers de segurança
- Rate limiting por IP
- CORS configurável
- Validação de entrada com Zod

## 🚀 Deploy

O serviço pode ser deployado usando:

- Docker containers
- PM2
- systemd
- Kubernetes

## 📝 Migração do Supabase

Este serviço substitui as seguintes funcionalidades do Supabase:

- ✅ Queries SQL diretas
- ✅ Realtime subscriptions
- ✅ Row Level Security (implementada via API)
- ✅ Logs de auditoria

## 🤝 Contribuição

1. Fork o projeto
2. Crie uma branch para sua feature
3. Commit suas mudanças
4. Push para a branch
5. Abra um Pull Request
