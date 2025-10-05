FROM node:22-alpine AS builder

RUN npm install -g pnpm

COPY packages/auth-sdk /packages/auth-sdk

COPY packages/session /packages/session

WORKDIR /app

COPY prazo-zero/authentication/package.json ./

RUN pnpm install

COPY prazo-zero/authentication ./

RUN pnpm build

FROM node:22-alpine

WORKDIR /app

RUN npm install -g serve

COPY --from=builder /app/dist ./dist

EXPOSE 4000

CMD ["serve", "-s", "dist", "-l", "4000", "-n"]