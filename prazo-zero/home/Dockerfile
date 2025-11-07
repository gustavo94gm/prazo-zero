FROM node:22-alpine

RUN npm install -g pnpm

COPY packages/auth-sdk /packages/auth-sdk

COPY packages/session /packages/session

COPY packages/design-system /packages/design-system

WORKDIR /app

COPY prazo-zero/home/package.json prazo-zero/home/pnpm-lock.yaml ./

RUN pnpm install --frozen-lockfile

COPY prazo-zero/home ./

RUN pnpm build

EXPOSE 4003

CMD ["pnpm", "preview"]
