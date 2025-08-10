#!/bin/bash
# scripts/setup-env.sh
#
# Configura os arquivos de ambiente (.env.local) para todos os microserviços
# de forma automática e verifica configurações críticas.

# Encerra o script imediatamente se um comando falhar.
set -e

if command -v tput >/dev/null 2>&1; then
    GREEN=$(tput setaf 2)
    YELLOW=$(tput setaf 3)
    RED=$(tput setaf 1)
    BLUE=$(tput setaf 4)
    NC=$(tput sgr0)
else
    GREEN='\033[0;32m'
    YELLOW='\033[0;33m'
    RED='\033[0;31m'
    BLUE='\033[0;34m'
    NC='\033[0m'
fi

log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[OK]${NC} $1"
}

log_warn() {
    echo -e "${YELLOW}[AVISO]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERRO]${NC} $1" >&2
}

check_dependency() {
    if ! command -v "$1" &> /dev/null; then
        log_error "Comando necessário não encontrado: '$1'. Por favor, instale-o."
        exit 1
    fi
}

setup_env_file() {
    local service_path=$1
    local service_name=$2
    
    if [ -f "${service_path}/.env.example" ]; then
        if [ ! -f "${service_path}/.env.local" ]; then
            cp "${service_path}/.env.example" "${service_path}/.env.local"
            log_success "Criado: ${service_path}/.env.local. ${YELLOW}Atenção: Configure os valores neste arquivo.${NC}"
        else
            log_info "Já existe: ${service_path}/.env.local. Nenhuma ação foi tomada."
        fi
    else
        log_warn "Template não encontrado: ${service_path}/.env.example"
    fi
}

check_env_var() {
    local file=$1
    local var=$2
    local service=$3
    
    if [ -f "$file" ]; then
        if grep -qE "^${var}=(|.*your-.*|.*username:password.*)$" "$file"; then
            log_error "Ação necessária em '${service}': Configure a variável '${var}' no arquivo ${file}"
            critical_missing=true
        fi
    fi
}

log_info "Iniciando configuração de ambiente para microserviços..."
echo ""

log_info "Verificando dependências..."
check_dependency "grep"
check_dependency "cp"
check_dependency "find"
log_success "Dependências resolvidas."
echo ""

if [ ! -f "package.json" ]; then
    log_error "Execute este script a partir do diretório raiz do projeto (onde o package.json está localizado)."
    exit 1
fi

log_info "Configurando ambiente do Frontend..."
setup_env_file "." "frontend"
echo ""

log_info "Configurando ambientes dos Microserviços..."
if [ -d "./services" ]; then
    for service_dir in ./services/*; do
        if [ -d "${service_dir}" ]; then
            service_name=$(basename "${service_dir}")
            log_info "  -> Processando: ${service_name}"
            setup_env_file "${service_dir}" "${service_name}"
        fi
    done
else
    log_warn "Diretório './services' não encontrado. Pulando configuração de microserviços."
fi
echo ""


log_info "Verificando configurações críticas..."
critical_missing=false

# Variáveis críticas do Frontend (se existir .env.local)
check_env_var ".env.local" "DATABASE_URL" "Frontend"
check_env_var ".env.local" "REDIS_URL" "Frontend"
check_env_var ".env.local" "BETTER_AUTH_SECRET" "Frontend"

# Variáveis críticas dos Microserviços (se existirem .env.local)
check_env_var "./services/auth-service/.env.local" "DATABASE_URL" "Auth Service"
check_env_var "./services/auth-service/.env.local" "REDIS_URL" "Auth Service"
check_env_var "./services/auth-service/.env.local" "JWT_SECRET" "Auth Service"
check_env_var "./services/auth-service/.env.local" "RESEND_API_KEY" "Auth Service"

check_env_var "./services/database-service/.env.local" "DATABASE_URL" "Database Service"
check_env_var "./services/database-service/.env.local" "REDIS_URL" "Database Service"
echo ""

if [ "$critical_missing" = true ]; then
    log_error "IMPORTANTE: Configure as variáveis críticas marcadas acima antes de executar os serviços."
    echo ""
    echo -e "${YELLOW}--- Guia Rápido de Configuração ---${NC}"
    echo "  DATABASE_URL:    String de conexão do PostgreSQL. Ex: postgresql://user:pass@host:port/db"
    echo "  REDIS_URL:       String de conexão do Redis. Ex: redis://:pass@host:port/0"
    echo "  BETTER_AUTH_SECRET/JWT_SECRET: Chave secreta com pelo menos 32 caracteres."
    echo "    -> Para gerar uma chave segura, use o comando: openssl rand -hex 32"
    echo "  RESEND_API_KEY:  Chave da API do serviço Resend para envio de e-mails."
    echo ""
else
    log_success "Verificações básicas de configuração passaram com sucesso."
fi

echo -e "${BLUE}--- Próximos Passos ---${NC}"
echo "1. Revise e preencha os valores corretos em cada arquivo '.env.local' criado."
echo "2. Garanta que seus serviços externos (PostgreSQL, Redis) estão acessíveis."
echo "3. Para iniciar os serviços em background, execute:"
echo "   docker-compose -f docker-compose.microservices.yml up -d"
echo ""
echo "Comandos úteis do projeto:"
echo "  - Desenvolvimento local (com hot-reload): ./scripts/dev-microservices.sh"
echo "  - Deploy em produção:                    ./scripts/prod-deploy.sh"
echo ""
log_info "Script finalizado."