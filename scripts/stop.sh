#!/bin/bash

# Prazo Zero - Stop All Services
# Para todos os microserviços em execução

set -e

echo "🛑 Parando todos os serviços do Prazo Zero..."

# Verificar quais docker-compose estão rodando e pará-los
if docker-compose -f docker-compose.microservices.dev.yml ps -q 2>/dev/null | grep -q .; then
    echo "📦 Parando ambiente de desenvolvimento..."
    docker-compose -f docker-compose.microservices.dev.yml down
fi

if docker-compose -f docker-compose.microservices.prod.yml ps -q 2>/dev/null | grep -q .; then
    echo "📦 Parando ambiente de produção..."
    docker-compose -f docker-compose.microservices.prod.yml down
fi

# Também parar o docker-compose legacy se estiver rodando
if docker-compose -f docker-compose.microservices.yml ps -q 2>/dev/null | grep -q .; then
    echo "📦 Parando configuração legacy..."
    docker-compose -f docker-compose.microservices.yml down
fi

echo ""
echo "✅ Todos os serviços foram parados com sucesso!"
echo ""
echo "🔧 Comandos opcionais de limpeza:"
echo "   Remover volumes:  docker-compose -f docker-compose.microservices.dev.yml down -v"
echo "   Limpar imagens:   docker image prune -f"
echo "   Limpar sistema:   docker system prune -f"
