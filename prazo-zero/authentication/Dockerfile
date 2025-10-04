FROM node:22-alpine

WORKDIR /app

RUN npm install -g pnpm

COPY packages/auth-sdk /packages/auth-sdk

COPY prazo-zero/authentication/package.json ./

RUN pnpm install

COPY prazo-zero/authentication ./

EXPOSE 4000

CMD ["pnpm", "preview", "--host", "0.0.0.0", "--port", "4000"]