FROM node:22-alpine AS builder

RUN npm install -g pnpm

WORKDIR /app

COPY packages ./packages
COPY prazo-zero/authentication/package.json ./
COPY prazo-zero/authentication/pnpm-lock.yaml ./

RUN echo -e "packages:\n  - 'packages/*'\n  - 'prazo-zero/authentication'" > pnpm-workspace.yaml

RUN pnpm install --frozen-lockfile --reporter=silent

COPY prazo-zero/authentication ./

RUN pnpm build

FROM node:22-alpine

WORKDIR /app

RUN npm install -g serve

COPY --from=builder /app/dist ./dist

EXPOSE 4000

CMD ["serve", "-s", "dist", "-l", "4000", "-n"]