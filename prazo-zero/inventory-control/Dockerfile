FROM node:22-alpine

WORKDIR /app

RUN npm install -g pnpm

COPY packages/auth-sdk /packages/auth-sdk

COPY packages/session /packages/session

COPY prazo-zero/inventory-control/package.json prazo-zero/inventory-control/pnpm-lock.yaml ./

RUN pnpm install

COPY prazo-zero/inventory-control ./

EXPOSE 4001

CMD ["pnpm", "preview", "--host", "0.0.0.0", "--port", "4001"]
