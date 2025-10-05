FROM node:22-alpine AS builder

RUN npm install -g pnpm

COPY packages/auth-sdk /packages/auth-sdk

COPY packages/session /packages/session

WORKDIR /app

COPY prazo-zero/inventory-control/package.json prazo-zero/inventory-control/pnpm-lock.yaml ./

RUN pnpm install

COPY prazo-zero/inventory-control ./

RUN pnpm build

FROM node:22-alpine

WORKDIR /app

RUN npm install -g serve

COPY --from=builder /app/dist ./dist

EXPOSE 4001

CMD ["serve", "-s", "dist", "-l", "4001", "-n"]
