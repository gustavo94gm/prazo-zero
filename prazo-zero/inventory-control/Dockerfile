FROM node:22-alpine

RUN npm install -g pnpm

COPY packages/auth-sdk /packages/auth-sdk

COPY packages/session /packages/session

COPY packages/design-system /packages/design-system

WORKDIR /app

COPY prazo-zero/inventory-control/package.json prazo-zero/inventory-control/pnpm-lock.yaml ./

RUN pnpm install --frozen-lockfile

COPY prazo-zero/inventory-control ./

RUN pnpm build

EXPOSE 4004

CMD ["pnpm", "preview"]
