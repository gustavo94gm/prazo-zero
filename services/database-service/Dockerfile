FROM node:18-alpine

# Instalar pnpm
RUN npm install -g pnpm

# Criar diretório da aplicação
WORKDIR /app

# Copiar package.json e pnpm-lock.yaml
COPY package.json pnpm-lock.yaml* ./

# Instalar dependências
RUN pnpm install --frozen-lockfile

# Copiar código fonte
COPY . .

# Build da aplicação
RUN pnpm run build

# Expor porta
EXPOSE 3002

# Iniciar aplicação
CMD ["pnpm", "start"]
