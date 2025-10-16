FROM node:22-alpine AS builder

RUN npm install -g pnpm

WORKDIR /app

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY packages ./packages
COPY prazo-zero/root-config ./prazo-zero/root-config

RUN pnpm install --frozen-lockfile

WORKDIR /app/prazo-zero/root-config

RUN pnpm build

EXPOSE 4000

CMD ["pnpm", "dev"]