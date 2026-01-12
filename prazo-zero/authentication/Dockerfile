FROM node:22-alpine

RUN npm install -g pnpm

WORKDIR /packages

COPY packages/auth-sdk /packages/auth-sdk

COPY packages/session /packages/session

COPY packages/design-system /packages/design-system

WORKDIR /packages/auth-sdk
RUN pnpm install --frozen-lockfile

WORKDIR /packages/session
RUN pnpm install --frozen-lockfile

RUN pnpm build

WORKDIR /app

COPY prazo-zero/authentication/package.json prazo-zero/authentication/pnpm-lock.yaml ./

RUN pnpm install --frozen-lockfile

COPY prazo-zero/authentication ./

RUN pnpm build

EXPOSE 4001

CMD ["pnpm", "preview"]
