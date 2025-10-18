FROM node:22-alpine

RUN npm install -g pnpm

COPY packages/auth-sdk /packages/auth-sdk

COPY packages/session /packages/session

WORKDIR /app

COPY prazo-zero/root-config/package.json prazo-zero/root-config/pnpm-lock.yaml ./

RUN pnpm install --frozen-lockfile

COPY prazo-zero/root-config ./

EXPOSE 4000

CMD ["sh", "-c", "pnpm dev --host 0.0.0.0"]