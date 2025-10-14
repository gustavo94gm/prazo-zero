FROM node:22-alpine AS builder

RUN npm install -g pnpm

COPY packages/auth-sdk /packages/auth-sdk

COPY packages/session /packages/session

WORKDIR /app

COPY prazo-zero/sidebar/package.json prazo-zero/sidebar/pnpm-lock.yaml ./

RUN pnpm install --frozen-lockfile

COPY prazo-zero/sidebar ./

RUN pnpm build

FROM node:22-alpine

WORKDIR /app

RUN npm install -g serve

COPY --from=builder /app/dist ./dist

EXPOSE 4002

CMD ["serve", "-s", "dist", "-l", "4002", "-n", "--cors"]