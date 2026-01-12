FROM node:22-alpine

RUN npm install -g pnpm

COPY packages/session /packages/session

COPY packages/design-system /packages/design-system

WORKDIR /app

COPY prazo-zero/team/package.json prazo-zero/team/pnpm-lock.yaml ./

RUN pnpm install --frozen-lockfile

COPY prazo-zero/team ./

RUN pnpm build

EXPOSE 4005

CMD ["pnpm", "preview"]