FROM node:22-alpine

RUN npm install -g pnpm

COPY packages/auth-sdk /packages/auth-sdk

COPY packages/session /packages/session

WORKDIR /app

COPY prazo-zero/sidebar/package.json prazo-zero/sidebar/pnpm-lock.yaml ./

RUN pnpm install --frozen-lockfile

COPY prazo-zero/sidebar ./

EXPOSE 4002

CMD ["sh", "-c", "NODE_ENV=development npx vite --port 4002"]