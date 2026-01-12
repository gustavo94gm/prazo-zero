This is a **micro-frontends + microservices monorepo** for an expiration date control platform. Write concise, actionable code changes following the specific architecture and conventions below.

## Architecture Overview

**Frontend**: Single-SPA micro-frontends orchestrated by `prazo-zero/root-config/`

- `root-config` (port 4000): SystemJS import-map orchestrator, handles auth guards & routing
- `authentication` (4001), `sidebar` (4002), `home` (4003), `inventory-control` (4004), `team` (4005), `donations` (4006): Independent Vite + React apps
- Shared packages: `@prazo-zero/auth-sdk`, `@prazo-zero/session`, `@prazo-zero/design-system` in `packages/`

**Backend**: Go microservices with OpenTelemetry tracing (Jaeger on port 16686)

- `auth-service-go` (3001): JWT auth (access + refresh tokens), magic links, OTP, Google OAuth
- `awise-service` (3003): External API integration with observability
- Database: Multi-schema PostgreSQL (schemas: `tenants`, `catalog`, `auditing`, `integrations`) — see `Database.md`

**Gateway**: Kong API Gateway (`gateway/kong/kong.yml`) — commented out but configured with:

- CORS, rate limiting, health checks, circuit breakers
- Routes like `/api/v1/auth/*`, `/api/v1/session/*`, `/api/v1/products`, `/api/v1/persons-config/*`
- Currently using Traefik (Coolify) in production with labels in `docker-compose.yml`

## Developer Workflows

**Local development** (Docker Compose):

```bash
# Start all micro-frontends + services with hot-reload
docker-compose -f docker-compose-dev.yml up

# Individual Go service (example: auth-service)
cd services/auth-service-go
go mod download
air  # hot-reload via .air.toml, or: go run ./cmd/main.go

# Individual micro-frontend (example: authentication)
cd prazo-zero/authentication
pnpm dev  # runs on port 4001
```

**Production build**:

```bash
docker-compose up  # builds production images for all services
```

**Frontend package management**: Always use `pnpm`, never `npm` or `yarn`. This is a **pnpm workspaces monorepo** (no root `package.json` — each micro-frontend/package has its own).

**Go services structure** (Clean Architecture):

```
services/<service-name>/
├── cmd/main.go              # Entry point with DI wiring
├── internal/
│   ├── config/             # Viper config loading + validation
│   ├── domain/             # Business entities (User, Product, etc.)
│   ├── handlers/           # Gin HTTP handlers
│   ├── middleware/         # Gin middleware (CORS, auth, logging)
│   ├── repositories/       # Gorm database repositories
│   ├── services/           # Business logic + external clients
│   └── telemetry/          # OpenTelemetry setup
├── .env.example            # Required env vars
├── Dockerfile              # Production multi-stage build
└── Dockerfile.dev          # Development with Air hot-reload
```

## Project-Specific Conventions

**Authentication flow**:

1. Micro-frontends call `auth-service-go` endpoints: `/api/v1/auth/magic-link`, `/api/v1/auth/otp/generate`, `/api/v1/auth/google/login`
2. JWT tokens issued with configurable TTL (env: `JWT_ACCESS_TOKEN_TTL`, `JWT_REFRESH_TOKEN_TTL`)
3. Session management via `/api/v1/session/*` (requires auth middleware)
4. `root-config` enforces auth guards via `src/auth-guard.ts` using `@prazo-zero/session` package

**Micro-frontend integration**:

- Each app exports `single-spa-application.tsx` with lifecycle methods (bootstrap, mount, unmount)
- Root config imports via SystemJS: `http://localhost:400X/src/single-spa-application.tsx` (dev) or `/assets/...` (prod)
- Shared state via `@prazo-zero/session` package (localStorage + React Context)

**Environment variables**:

- Go services: Use `.env` files (see `.env.example` in service folders). Load via Viper in `internal/config/`.
- Vite apps: **Must** prefix with `VITE_` for client-side access: `import.meta.env.VITE_AUTH_SERVICE_URL`
- Docker: Pass via `environment:` in compose files, build args in `Dockerfile`

**Database access pattern** (multi-schema):

- All services use Gorm with PostgreSQL connection string from `DB_SOURCE` env var
- Schemas: `tenants.*` (companies, members), `catalog.*` (products, inventory), `auditing.*` (logs, metrics)
- Row Level Security (RLS) enabled on tenant-scoped tables
- Audit logs automatically recorded in `auditing.audit_logs` via triggers

**Tracing & observability**:

- All Go services instrument with OpenTelemetry (`internal/telemetry/`)
- Jaeger endpoint: `http://jaeger:4318/v1/traces` (local dev) or `jaeger.prazozero.com.br` (prod)
- Gin routes use `otelgin.Middleware("service-name-tracer")`
- Keep span names semantic: `auth.login`, `inventory.create_batch`

**Logging**: Use Zap in Go services (structured JSON logging). Initialize in `cmd/main.go`:

```go
logger, _ := zap.NewProduction()
defer logger.Sync()
```

## Common Tasks & Quick Fixes

**Adding a new micro-frontend route**:

1. Add route to `prazo-zero/root-config/src/layout.ts` (single-spa-layout)
2. Register application in `src/main.ts` with dev/prod URLs
3. Update `packages/session/src/types.ts` if route needs auth

**Adding a new Go service endpoint**:

1. Define handler in `internal/handlers/<resource>_handler.go`
2. Wire up in `cmd/main.go` Gin router group
3. Update Kong config in `gateway/kong/kong.yml` (service + route)
4. Document in service's `.env.example` if new env vars needed

**Updating shared packages** (`@prazo-zero/*`):

```bash
cd packages/auth-sdk  # or design-system, session
pnpm build            # builds to dist/ via tsup
# Micro-frontends will pick up changes automatically (file: protocol in package.json)
```

**Running tests**:

```bash
# Go services
cd services/auth-service-go
go test ./... -v

# Frontend (if tests exist)
cd prazo-zero/authentication
pnpm test
```

**Health checks**: All services expose `/health` endpoint (used by Docker healthchecks and Kong upstreams).

## Files to Reference

- `gateway/kong/kong.yml`: Complete API routing, CORS, rate limits, health checks
- `docker-compose-dev.yml`: Development setup with hot-reload for all services
- `Database.md`: Multi-schema PostgreSQL architecture, indexes, RLS policies
- `services/auth-service-go/cmd/main.go`: DI wiring example, Gin setup, telemetry init
- `prazo-zero/root-config/src/main.ts`: Single-SPA registration + import-map config
- `packages/auth-sdk/src/`: Shared auth utilities (login, session checks)
- `.env.example` files in service folders: Required environment variables

## Safety Rules

- **Never commit secrets**: Use `.env.example` templates only. Secrets go in actual `.env` (gitignored) or Coolify env vars.
- **No breaking auth changes**: JWT token structure changes require coordination with all micro-frontends.
- **Kong config**: If adding/modifying routes, ensure service names match `docker-compose.yml` service names.
- **Database migrations**: Changes to `Database.md` schema must be scripted in `database-migrations/` folder.
- **Small PRs**: Keep changes scoped to one service or micro-frontend. Avoid monorepo-wide refactors.

## Quick Command Reference

```bash
# Start everything (dev)
docker-compose -f docker-compose-dev.yml up

# Individual micro-frontend
cd prazo-zero/authentication && pnpm dev

# Individual Go service (hot-reload)
cd services/auth-service-go && air

# Build shared package
cd packages/auth-sdk && pnpm build

# Lint Go code
cd services/auth-service-go && go vet ./...

# View Jaeger traces
open http://localhost:16686
```

---

**Questions?** Check service-specific `.env.example`, `Dockerfile.dev`, or relevant `package.json` for detailed config. Ping the team if patterns are unclear.
