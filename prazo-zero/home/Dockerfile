FROM node:22-alpine

RUN npm install -g pnpm

COPY packages/auth-sdk /packages/auth-sdk

COPY packages/session /packages/session

WORKDIR /app

COPY prazo-zero/home/package.json prazo-zero/home/pnpm-lock.yaml ./

RUN pnpm install --frozen-lockfile

COPY prazo-zero/home ./

EXPOSE 4003

CMD ["sh", "-c", "NODE_ENV=development npx vite --port 4003"]