FROM node:22-alpine

RUN npm install -g pnpm

COPY packages/auth-sdk /packages/auth-sdk

COPY packages/session /packages/session

COPY packages/design-system /packages/design-system

WORKDIR /app

COPY prazo-zero/sidebar/package.json prazo-zero/sidebar/pnpm-lock.yaml ./

RUN pnpm install --frozen-lockfile

COPY prazo-zero/sidebar ./

RUN pnpm build

EXPOSE 4002

CMD ["pnpm", "preview"]