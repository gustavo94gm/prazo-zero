#!/bin/bash

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
MAGENTA='\033[0;35m'
CYAN='\033[0;36m'
NC='\033[0m'
BOLD='\033[1m'

CHECK="✓"
CROSS="✗"
ARROW="→"
SPINNER=("⠋" "⠙" "⠹" "⠸" "⠼" "⠴" "⠦" "⠧" "⠇" "⠏")

PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

MICROFRONTENDS=(
  "authentication"
  "inventory-control"
  "sidebar"
  "home"
  "root-config"
  "team"
  "donations"
)

TOTAL_STEPS=$((${#MICROFRONTENDS[@]} + 1))
CURRENT_STEP=0
START_TIME=$(date +%s)
MODE="${1:-all}"

print_header() {
  clear
  echo -e "${BOLD}${MAGENTA}"
  echo "╔════════════════════════════════════════════════════════════╗"
  echo "║                                                            ║"
  echo "║            PRAZO-ZERO DEVELOPMENT SETUP                    ║"
  echo "║                                                            ║"
  echo "╚════════════════════════════════════════════════════════════╝"
  echo -e "${NC}"
  echo ""
}

print_progress_bar() {
  local current=$1
  local total=$2
  local width=50
  local percentage=$((current * 100 / total))
  local completed=$((width * current / total))
  local remaining=$((width - completed))
  
  echo -ne "${CYAN}Progresso: [${NC}"
  printf "${GREEN}%${completed}s" | tr ' ' '█'
  printf "${NC}%${remaining}s" | tr ' ' '░'
  echo -ne "${CYAN}] ${BOLD}${percentage}%%${NC}\n"
}

print_status() {
  local status=$1
  local message=$2
  
  case $status in
    "info")
      echo -e "${BLUE}${ARROW}${NC} ${message}"
      ;;
    "success")
      echo -e "${GREEN}${CHECK}${NC} ${message}"
      ;;
    "error")
      echo -e "${RED}${CROSS}${NC} ${message}"
      ;;
    "warning")
      echo -e "${YELLOW}!${NC} ${message}"
      ;;
  esac
}

print_section() {
  local title=$1
  echo ""
  echo -e "${BOLD}${CYAN}━━━ ${title} ━━━${NC}"
  echo ""
}

print_usage() {
  echo -e "${BOLD}Uso:${NC} ./dev.sh [frontend]"
  echo ""
  echo "Sem argumentos: instala deps dos micro-frontends e inicia todos os serviços (down/up)."
  echo "frontend: remove node_modules, reinstala deps dos micro-frontends e dá restart apenas nos containers de frontend."
}

show_spinner() {
  local pid=$1
  local message=$2
  local i=0
  
  while kill -0 $pid 2>/dev/null; do
    echo -ne "\r${YELLOW}${SPINNER[$i]}${NC} ${message}"
    i=$(( (i + 1) % ${#SPINNER[@]} ))
    sleep 0.1
  done
  
  echo -ne "\r"
}

check_pnpm() {
  if ! command -v pnpm &> /dev/null; then
    print_status "error" "pnpm não está instalado!"
    echo ""
    echo -e "${YELLOW}Instale o pnpm executando:${NC}"
    echo -e "  ${BOLD}npm install -g pnpm${NC}"
    echo ""
    exit 1
  fi
}

check_docker() {
  if ! docker info &> /dev/null; then
    print_status "error" "Docker não está rodando!"
    echo ""
    echo -e "${YELLOW}Inicie o Docker e tente novamente.${NC}"
    echo ""
    exit 1
  fi
}

install_dependencies() {
  local microfrontend=$1
  local path="${PROJECT_ROOT}/prazo-zero/${microfrontend}"
  
  CURRENT_STEP=$((CURRENT_STEP + 1))
  
  print_header
  print_progress_bar $CURRENT_STEP $TOTAL_STEPS
  print_section "Instalando dependências: ${microfrontend}"
  
  if [ ! -d "$path" ]; then
    print_status "error" "Diretório não encontrado: ${path}"
    return 1
  fi
  
  cd "$path" || return 1

  print_status "info" "Removendo node_modules..."
  sudo rm -rf node_modules

  print_status "info" "Executando pnpm i..."
  echo ""

  pnpm i --silent > /tmp/pnpm_${microfrontend}.log 2>&1 &
  local pnpm_pid=$!

  show_spinner $pnpm_pid "Instalando pacotes..."

  wait $pnpm_pid
  local exit_code=$?

  if [ $exit_code -eq 0 ]; then
    print_status "success" "Dependências instaladas com sucesso!"
  else
    print_status "error" "Erro ao instalar dependências"
    echo ""
    echo -e "${YELLOW}Log de erro:${NC}"
    cat /tmp/pnpm_${microfrontend}.log
    return 1
  fi

  sleep 0.5
}

start_docker_compose() {
  CURRENT_STEP=$((CURRENT_STEP + 1))
  
  print_header
  print_progress_bar $CURRENT_STEP $TOTAL_STEPS
  print_section "Iniciando serviços Docker"
  
  cd "$PROJECT_ROOT" || return 1
  
  print_status "info" "Parando containers existentes..."
  docker-compose -f docker-compose-dev.yml down > /dev/null 2>&1
  
  echo ""
  print_status "info" "Iniciando containers..."
  echo ""
  
  # Iniciar docker-compose
  docker-compose -f docker-compose-dev.yml up -d
  local exit_code=$?
  
  echo ""
  
  if [ $exit_code -eq 0 ]; then
    print_status "success" "Todos os serviços foram iniciados!"
  else
    print_status "error" "Erro ao iniciar os serviços Docker"
    return 1
  fi
  
  sleep 0.5
}

restart_frontend_containers() {
  CURRENT_STEP=$((CURRENT_STEP + 1))

  print_header
  print_progress_bar $CURRENT_STEP $TOTAL_STEPS
  print_section "Reiniciando containers de Frontend"

  cd "$PROJECT_ROOT" || return 1

  print_status "info" "Reiniciando containers: ${MICROFRONTENDS[*]}"
  echo ""

  docker-compose -f docker-compose-dev.yml restart ${MICROFRONTENDS[*]}
  local exit_code=$?

  echo ""

  if [ $exit_code -eq 0 ]; then
    print_status "success" "Containers de frontend reiniciados com sucesso!"
  else
    print_status "error" "Falha ao reiniciar containers de frontend"
    return 1
  fi

  sleep 0.5
}

print_summary() {
  local end_time=$(date +%s)
  local duration=$((end_time - START_TIME))
  local minutes=$((duration / 60))
  local seconds=$((duration % 60))
  
  print_header
  print_progress_bar $TOTAL_STEPS $TOTAL_STEPS
  print_section "Resumo da Execução"
  
  echo -e "${GREEN}${CHECK}${NC} ${BOLD}Setup concluído com sucesso!${NC}"
  echo ""
  echo -e "${CYAN}Tempo total:${NC} ${minutes}m ${seconds}s"
  echo ""
  echo -e "${BOLD}${YELLOW}Serviços disponíveis:${NC}"
  echo ""
  echo -e "  ${BLUE}${ARROW}${NC} Root Config:        ${CYAN}http://localhost:4000${NC}"
  echo -e "  ${BLUE}${ARROW}${NC} Authentication:     ${CYAN}http://localhost:4001${NC}"
  echo -e "  ${BLUE}${ARROW}${NC} Sidebar:            ${CYAN}http://localhost:4002${NC}"
  echo -e "  ${BLUE}${ARROW}${NC} Home:               ${CYAN}http://localhost:4003${NC}"
  echo -e "  ${BLUE}${ARROW}${NC} Inventory Control:  ${CYAN}http://localhost:4004${NC}"
  echo -e "  ${BLUE}${ARROW}${NC} Team:               ${CYAN}http://localhost:4005${NC}"
  echo -e "  ${BLUE}${ARROW}${NC} Donations:          ${CYAN}http://localhost:4006${NC}"
  echo ""
  echo -e "  ${BLUE}${ARROW}${NC} Jaeger (Tracing):   ${CYAN}http://localhost:16686${NC}"
  echo ""
  echo ""
}

main() {
  print_header
  
  case "$MODE" in
    all|"" ) MODE="all" ;;
    frontend ) MODE="frontend" ;;
    * )
      print_status "error" "Parâmetro inválido: $MODE"
      print_usage
      exit 1
      ;;
  esac
  
  echo -e "${BOLD}Verificando requisitos...${NC}"
  echo ""
  
  print_status "info" "Verificando instalação do pnpm..."
  check_pnpm
  print_status "success" "pnpm encontrado!"
  
  print_status "info" "Verificando Docker..."
  check_docker
  print_status "success" "Docker está rodando!"
  
  sleep 1
  
  for microfrontend in "${MICROFRONTENDS[@]}"; do
    install_dependencies "$microfrontend" || exit 1
  done

  if [ "$MODE" = "frontend" ]; then
    restart_frontend_containers || exit 1
  else
    start_docker_compose || exit 1
  fi
  
  print_summary
}

trap 'echo -e "\n${RED}Script interrompido pelo usuário${NC}"; exit 130' INT TERM

main
