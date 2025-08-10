#!/bin/bash

# Prazo Zero - Logs Viewer
# Visualiza logs dos microserviços

set -e

# Função para mostrar ajuda
show_help() {
    echo "📋 Visualizador de Logs - Prazo Zero"
    echo ""
    echo "Uso: $0 [ambiente] [serviço]"
    echo ""
    echo "Ambientes:"
    echo "  dev   - Logs do ambiente de desenvolvimento"
    echo "  prod  - Logs do ambiente de produção"
    echo ""
    echo "Serviços (opcional):"
    echo "  auth-service      - Logs apenas do serviço de autenticação"
    echo "  database-service  - Logs apenas do serviço de banco de dados"
    echo "  frontend          - Logs apenas do frontend"
    echo ""
    echo "Exemplos:"
    echo "  $0 dev                    # Todos os logs do ambiente dev"
    echo "  $0 prod auth-service      # Logs do auth-service em produção"
    echo "  $0 dev frontend           # Logs do frontend em desenvolvimento"
}

# Verificar parâmetros
if [ $# -eq 0 ] || [ "$1" = "-h" ] || [ "$1" = "--help" ]; then
    show_help
    exit 0
fi

ENVIRONMENT=$1
SERVICE=${2:-""}

# Definir arquivo docker-compose baseado no ambiente
case $ENVIRONMENT in
    "dev")
        COMPOSE_FILE="docker-compose.microservices.dev.yml"
        ;;
    "prod")
        COMPOSE_FILE="docker-compose.microservices.prod.yml"
        ;;
    *)
        echo "❌ Ambiente inválido: $ENVIRONMENT"
        echo "   Use 'dev' ou 'prod'"
        show_help
        exit 1
        ;;
esac

# Verificar se o arquivo docker-compose existe
if [ ! -f "$COMPOSE_FILE" ]; then
    echo "❌ Arquivo $COMPOSE_FILE não encontrado"
    exit 1
fi

# Mostrar logs
if [ -z "$SERVICE" ]; then
    echo "📋 Mostrando logs de todos os serviços ($ENVIRONMENT)..."
    echo "   Use Ctrl+C para sair"
    echo ""
    docker-compose -f "$COMPOSE_FILE" logs -f
else
    echo "📋 Mostrando logs do serviço '$SERVICE' ($ENVIRONMENT)..."
    echo "   Use Ctrl+C para sair"
    echo ""
    docker-compose -f "$COMPOSE_FILE" logs -f "$SERVICE"
fi
