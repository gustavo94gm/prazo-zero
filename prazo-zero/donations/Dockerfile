FROM node:22-alpine

RUN npm install -g pnpm

COPY packages/design-system /packages/design-system

COPY packages/api /packages/api

COPY packages/session /packages/session

WORKDIR /app

COPY prazo-zero/donations/package.json prazo-zero/donations/pnpm-lock.yaml ./

RUN pnpm install --frozen-lockfile

COPY prazo-zero/donations ./

RUN pnpm build

EXPOSE 4006

CMD ["pnpm", "preview"]
