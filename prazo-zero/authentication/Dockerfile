FROM node:22-alpine AS builder

RUN npm install -g pnpm

WORKDIR /app

COPY packages ./packages

COPY prazo-zero/authentication/package.json ./
COPY prazo-zero/authentication/pnpm-lock.yaml ./

RUN pnpm install --frozen-lockfile

COPY prazo-zero/authentication ./

RUN pnpm build

FROM node:22-alpine

WORKDIR /app

RUN npm install -g serve

COPY --from=builder /app/dist ./dist

EXPOSE 400

CMD ["serve", "-s", "dist", "-l", "4000", "-n"]