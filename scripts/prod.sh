#!/bin/bash

# Prazo Zero - Production Environment Launcher
# Executa todos os microserviços em modo de produção otimizado

set -e

echo "🏭 Iniciando Prazo Zero - Ambiente de Produção"
echo "📋 Serviços que serão iniciados:"
echo "   - Auth Service (porta 3001)"
echo "   - Database Service (porta 3002)"
echo "   - Frontend (porta 3000)"
echo ""

# Verificar se os arquivos necessários existem
if [ ! -f "services/auth-service/.env" ]; then
    echo "❌ Erro: Arquivo services/auth-service/.env não encontrado"
    echo "   Crie o arquivo com suas variáveis de ambiente (DATABASE_URL, REDIS_URL)"
    exit 1
fi

if [ ! -f ".env.local" ]; then
    echo "❌ Erro: Arquivo .env.local não encontrado para o frontend"
    echo "   Crie o arquivo com as variáveis de ambiente do frontend"
    exit 1
fi

# Verificar se as portas estão disponíveis
check_port() {
    if lsof -Pi :$1 -sTCP:LISTEN -t >/dev/null ; then
        echo "❌ Erro: Porta $1 já está em uso"
        echo "   Pare o serviço que está usando a porta $1 antes de continuar"
        exit 1
    fi
}

echo "🔍 Verificando disponibilidade de portas..."
check_port 3000
check_port 3001
check_port 3002

echo "✅ Todas as portas estão disponíveis"
echo ""

# Executar docker-compose em modo production
echo "🐳 Iniciando containers em modo produção..."
echo "⏳ Este processo pode demorar alguns minutos na primeira execução..."

docker-compose -f docker-compose.microservices.prod.yml up -d --build

echo ""
echo "⏳ Aguardando serviços ficarem prontos..."
sleep 10

# Verificar se os serviços estão rodando
echo "🔍 Verificando status dos serviços..."

check_service() {
    local service_name=$1
    local port=$2
    local endpoint=$3
    
    if curl -f -s "http://localhost:$port$endpoint" > /dev/null; then
        echo "✅ $service_name está funcionando"
    else
        echo "❌ $service_name não está respondendo"
        echo "   Verificar logs: docker-compose -f docker-compose.microservices.prod.yml logs $service_name"
    fi
}

check_service "Auth Service" 3001 "/health"
check_service "Database Service" 3002 "/health"
check_service "Frontend" 3000 "/"

echo ""
echo "🎉 Ambiente de produção iniciado!"
echo ""
echo "🌐 URLs dos serviços:"
echo "   Frontend:         http://localhost:3000"
echo "   Auth Service:     http://localhost:3001"
echo "   Database Service: http://localhost:3002"
echo ""
echo "📊 Health Checks:"
echo "   Auth Service:     http://localhost:3001/health"
echo "   Database Service: http://localhost:3002/health"
echo ""
echo "📝 Comandos úteis:"
echo "   Ver logs:         docker-compose -f docker-compose.microservices.prod.yml logs -f"
echo "   Parar serviços:   ./scripts/stop.sh"
echo "   Status:           docker-compose -f docker-compose.microservices.prod.yml ps"
