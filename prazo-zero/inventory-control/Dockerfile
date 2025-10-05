FROM node:22-alpine AS builder

RUN npm install -g pnpm

WORKDIR /app

COPY package.json pnpm-workspace.yaml ./
COPY packages ./packages
COPY prazo-zero/inventory-control ./prazo-zero/inventory-control

RUN pnpm install --no-frozen-lockfile

WORKDIR /app/prazo-zero/inventory-control

RUN pnpm build

FROM node:22-alpine

WORKDIR /app

RUN npm install -g serve

COPY --from=builder /app/prazo-zero/inventory-control/dist ./dist

EXPOSE 4001

CMD ["serve", "-s", "dist", "-l", "4001", "-n"]
