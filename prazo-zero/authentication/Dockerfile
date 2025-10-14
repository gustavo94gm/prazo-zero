FROM node:22-alpine AS builder

RUN npm install -g pnpm

WORKDIR /app

COPY package.json pnpm-workspace.yaml ./
COPY packages ./packages
COPY prazo-zero/authentication ./prazo-zero/authentication

RUN pnpm install --no-frozen-lockfile

WORKDIR /app/prazo-zero/authentication

RUN pnpm build

FROM node:22-alpine

WORKDIR /app

RUN npm install -g serve

COPY --from=builder /app/prazo-zero/authentication/dist ./dist

EXPOSE 4000

CMD ["serve", "-s", "dist", "-l", "4000", "-n", "--cors"]