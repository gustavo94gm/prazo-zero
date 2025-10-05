FROM node:22-alpine AS builder

RUN npm install -g pnpm

WORKDIR /app

COPY packages ./packages
COPY prazo-zero/inventory-control/package.json ./
COPY prazo-zero/inventory-control/pnpm-lock.yaml ./

RUN echo -e "packages:\n  - 'packages/*'\n  - 'prazo-zero/inventory-control'" > pnpm-workspace.yaml

RUN pnpm install --frozen-lockfile --reporter=silent

COPY prazo-zero/inventory-control ./

RUN pnpm build

FROM node:22-alpine

WORKDIR /app

RUN npm install -g serve

COPY --from=builder /app/dist ./dist

EXPOSE 4001

CMD ["serve", "-s", "dist", "-l", "4001", "-n"]
