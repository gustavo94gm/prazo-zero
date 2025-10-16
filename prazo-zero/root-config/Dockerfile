FROM node:22-alpine AS builder

RUN npm install -g pnpm

COPY packages/auth-sdk /packages/auth-sdk

COPY packages/session /packages/session

WORKDIR /app

COPY prazo-zero/root-config/package.json prazo-zero/root-config/pnpm-lock.yaml ./

RUN pnpm install --frozen-lockfile

COPY prazo-zero/root-config ./

RUN pnpm build

EXPOSE 4000

CMD ["pnpm", "dev"]