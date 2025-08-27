<!-- .github/copilot-instructions.md for prazo-zero monorepo -->
# Copilot instructions — Prazo Zero monorepo

Write concise, actionable code changes and PR suggestions for this repository. Focus on the repo's microservices + micro-frontends migration architecture and the concrete conventions used here.

Key points to follow when changing code:
- Preserve the monorepo structure: frontend lives under `prazo-zero/` (legacy monolith and new micro-frontends), backend services under `services/`, shared packages in `packages/`, and the gateway in `gateway/`.
- Use pnpm for all Node/JS package management (root `package.json` and many workspaces use pnpm lockfiles). Do not add or remove dependencies by editing `package.json` manually—suggest pnpm commands in PR text.
- When editing infrastructure or container configs, prefer updating `gateway/kong/kong.yml`, `docker-compose*.yml`, or service `Dockerfile(.dev)` files. Keep changes minimal and container-friendly.

Architecture overview (short):
- Gateway: Kong (configured in `gateway/kong/kong.yml`, exposes :8000).
- Auth Service: Node/Fastify (services/auth-service) — JWT auth via Kong, refresh tokens in Redis.
- Database Service: Go (services/database-service) — central DB client used by other services.
- Product Service: Go (services/product-service) — communicates with Database Service via HTTP client.
- Frontend: `prazo-zero/` contains Next.js monolith and micro-frontends (new micro-frontends intended to be Vite + React).

Developer workflows and useful commands (be explicit in suggestions):
- Root frontend (Next.js dev): `pnpm dev` runs the Next dev server (root `package.json` script uses `next dev --turbopack`).
- Build production: `pnpm build` (root) then `pnpm start` for Next.js.
- Service (Go) local run: from a service folder (e.g. `services/product-service`): `go mod download` then `go run ./cmd/main.go` or use the Docker Compose dev file: `docker-compose -f docker-compose.microservices.dev.yml up <service-name>`.
- To run a single micro-frontend or Vite app, use the `prazo-zero/<micro-frontend>` folder's `package.json` scripts (typical scripts: `dev`, `build`, `preview`). Recommend `pnpm install` in workspace root and `pnpm --filter <package> dev` when appropriate.

Project-specific conventions and patterns to follow in code suggestions:
- Auth and gateway: Kong validates JWT (HS256). Changes that touch auth flows must keep compatibility with `services/auth-service` endpoints: `/api/v1/auth/*` (signup, login, refresh, logout, me).
- Shared database access: Services do not connect directly to PostgreSQL in this repo — they call `services/database-service` (internal HTTP RPC). When modifying DB access, update the relevant client under `services/<service>/internal/services/database.go` or equivalent.
- Tracing: OpenTelemetry + Jaeger is configured for Go services (see `services/product-service/README.md` and `internal/telemetry` folders). Keep tracing spans semantically meaningful.
- Environment variables: Use `.env.example` files present in service folders. Frontend Vite apps must use `VITE_` prefixed env vars for client exposé.
- Docker/dev: Development images use hot-reload (`air` for Go services). Prefer editing local Docker Compose dev files (`docker-compose.microservices.dev.yml`) when suggesting local development flows.

Files and directories to reference in PRs or suggestions (examples):
- `gateway/kong/kong.yml` — routing and JWT plugin configuration for Kong
- `services/auth-service/` — auth server (Fastify + TypeScript), JWT generation and endpoints
- `services/database-service/` — central DB API (Go) used by product-service
- `services/product-service/README.md` — good summary of Product Service expectations and env vars
- `prazo-zero/` — frontend monolith and place for micro-frontends; see `prazo-zero/authentication/` which already contains a Vite app structure
- `packages/ui-components`, `packages/auth-sdk`, `packages/shared-utils` — intended shared packages (may be partially implemented). Prefer using these to share logic/UI.

Common quick fixes and checks an AI can do here:
- Fix missing `VITE_` prefix usage in frontend code that references client env vars.
- Suggest `pnpm --filter <pkg> dev` when adding/using package-level dev scripts in workspaces.
- When editing Go services, run `go vet` and `go test ./...` locally (mention these in PR checks). Keep build artifacts small.
- Where Kong routes are added, ensure service names match docker-compose service names (e.g., `product-service:3003`) and mention to update `docker-compose.*.yml` if needed.

Examples to include in suggestions (literal snippets you may use in PR text):
- "Run product service locally: from repo root `docker-compose -f docker-compose.microservices.dev.yml up product-service` or `cd services/product-service && go run ./cmd/main.go`." 
- "When adding a client-side env var, add `VITE_MY_VAR` to the micro-frontend `.env` and reference it as `import.meta.env.VITE_MY_VAR` in code." 
- "Use `pnpm --filter prazo-zero/authentication dev` to start only that micro-frontend in workspace mode after `pnpm install` at root." 

Safety and non-goals:
- Do not change production secrets or commit `.env` files with secrets. If a change needs secrets, clearly document required env vars and point to `.env.example` in the service folder.
- Avoid broad repo-wide refactors in a single PR — prefer small, service-scoped changes with tests.

If anything in this file is unclear or missing (for example: missing package scripts or env var names), ask the developer to point to the exact service folder or provide the relevant `package.json` / `.env.example` file so the suggestion can be updated.
