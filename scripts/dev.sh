#!/bin/bash

# Prazo Zero - Development Environment Launcher
# Executa todos os microserviços em modo de desenvolvimento com hot reload

set -e

echo "🚀 Iniciando Prazo Zero - Ambiente de Desenvolvimento"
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
    echo "⚠️  Aviso: Arquivo .env.local não encontrado para o frontend"
    echo "   Certifique-se de ter as variáveis de ambiente do frontend configuradas"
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

# Executar docker-compose
echo "🐳 Iniciando containers..."
docker-compose -f docker-compose.microservices.dev.yml up --build

echo ""
echo "🎉 Ambiente de desenvolvimento iniciado com sucesso!"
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
echo "📝 Para parar os serviços, use Ctrl+C ou execute:"
echo "   ./scripts/stop.sh"
