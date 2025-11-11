---
applyTo: 'services/**/*.go'
description: 'Padrões obrigatórios para desenvolvimento de microserviços Go no projeto Prazo-zero, definindo arquitetura, bibliotecas e práticas de código.'
---

# Padrões de Desenvolvimento de Microserviços Go - Prazo-zero

Este documento estabelece os padrões obrigatórios para desenvolvimento de serviços backend em Go no projeto Prazo-zero. Todos os microserviços devem seguir estas diretrizes para manter consistência, qualidade e manutenibilidade.

## Stack de Tecnologias Obrigatórias

### Framework Web & HTTP

- **Framework**: `github.com/gin-gonic/gin`
  - Router HTTP principal para todos os endpoints
  - Middleware-based architecture
  - Alto desempenho e baixa latência

### Configuração

- **Biblioteca**: `github.com/spf13/viper`
  - Gerenciamento de configuração via arquivos `.env`
  - Suporte a variáveis de ambiente com fallback
  - Validação obrigatória de configurações críticas
  - **Pattern**: Struct `Config` com tags `mapstructure` e método `Validate()`

### Logging Estruturado

- **Biblioteca**: `go.uber.org/zap`
  - Logging estruturado JSON em produção
  - Logging colorido para desenvolvimento
  - **Regra**: Sempre use `logger.Info()`, `logger.Error()`, `logger.Warn()` com campos estruturados via `zap.String()`, `zap.Error()`, etc.
  - **Proibido**: `fmt.Printf()`, `log.Println()` em código de produção

```go
// ✅ Correto
logger.Info("user created successfully",
    zap.String("user_id", userID),
    zap.String("email", email),
    zap.Duration("took", time.Since(start)),
)

// ❌ Errado
log.Printf("User %s created", userID)
```

### Telemetria & Observabilidade

- **OpenTelemetry**: `go.opentelemetry.io/otel`
  - **Exporter**: `go.opentelemetry.io/otel/exporters/otlp/otlptrace/otlptracehttp`
  - **Instrumentation Gin**: `go.opentelemetry.io/contrib/instrumentation/github.com/gin-gonic/gin/otelgin`
  - **Backend**: Jaeger (porta 4318 HTTP, porta 16686 UI)
  - **Sampler**: `AlwaysSample()` para desenvolvimento, `TraceIDRatioBased()` para produção
  - **Pattern**: Crie spans em operações importantes com `tracer.Start(ctx, "operation-name")`

```go
// ✅ Pattern obrigatório
ctx, span := r.tracer.Start(ctx, "UserRepository.FindUserByEmail")
defer span.End()
```

### Banco de Dados

- **ORM**: `gorm.io/gorm`
- **Driver**: `gorm.io/driver/postgres`
- **Database**: PostgreSQL com multi-schema (schemas: `auth`, `tenants`, `catalog`, `auditing`)
- **Migrations**: Auto-migration via `db.AutoMigrate()` + scripts SQL manuais em `/database-migrations/`
- **Connection Pool**: Configuração obrigatória de max_idle_conns, max_open_conns, conn_max_lifetime

```go
// ✅ Configuração obrigatória do pool
sqlDB, err := db.DB()
sqlDB.SetMaxIdleConns(10)
sqlDB.SetMaxOpenConns(100)
sqlDB.SetConnMaxLifetime(time.Hour)
sqlDB.SetConnMaxIdleTime(10 * time.Minute)
```

### Autenticação & Segurança

- **JWT**: `github.com/golang-jwt/jwt/v5`
  - Access tokens (TTL curto: 15min padrão)
  - Refresh tokens (TTL longo: 7 dias padrão)
- **Hashing**: `golang.org/x/crypto/bcrypt` para senhas (quando aplicável)
- **OAuth2**: `golang.org/x/oauth2` para integração Google OAuth

### Métricas

- **Biblioteca**: `github.com/prometheus/client_golang`
- **Endpoint**: `/metrics` exposto em todos os serviços
- **Pattern**: Middleware customizado para registrar métricas HTTP (latência, status codes, requests/sec)

### Utilitários

- **UUID**: `github.com/google/uuid` para geração de IDs
- **Cache**: `github.com/patrickmn/go-cache` para cache in-memory (OTPs, rate limiting)
- **Rate Limiting**: `golang.org/x/time/rate`
- **CORS**: `github.com/gin-contrib/cors`

## Arquitetura de Serviço (Clean Architecture)

### Estrutura de Diretórios Obrigatória

```
services/<service-name>/
├── cmd/
│   └── main.go              # Ponto de entrada (DI wiring, server setup)
├── internal/
│   ├── config/              # Configuração (Viper, validação)
│   │   └── config.go
│   ├── database/            # Setup do banco (GORM, pool)
│   │   └── client.go
│   ├── domain/              # Entidades de negócio (structs puros)
│   │   └── *.go
│   ├── ports/               # Interfaces (contratos entre camadas)
│   │   └── ports.go
│   ├── repositories/        # Implementações de acesso a dados (GORM)
│   │   └── *_repository.go
│   ├── services/            # Lógica de negócio, orquestração
│   │   └── *_service.go
│   ├── handlers/            # HTTP handlers (Gin)
│   │   ├── *.go
│   │   └── error_handler.go
│   ├── middleware/          # Middlewares (auth, logging, metrics, CORS, rate limit)
│   │   ├── auth.go
│   │   ├── cors.go
│   │   ├── logging.go
│   │   ├── metrics.go
│   │   └── rate_limit.go
│   └── telemetry/           # Observabilidade (OpenTelemetry, tracing)
│       └── tracing.go
├── pkg/                     # Pacote compartilhado (erros customizados, helpers)
│   └── errors/
│       └── errors.go
├── .env.example             # Template de variáveis de ambiente
├── .air.toml                # Configuração hot reload (desenvolvimento)
├── Dockerfile               # Build multi-stage para produção
├── Dockerfile.dev           # Build dev com Air
├── go.mod
└── go.sum
```

### Camadas e Responsabilidades

#### 1. Domain Layer (`internal/domain/`)

- **Responsabilidade**: Entidades de negócio puras (structs)
- **Regras**:
  - Zero dependências externas
  - Tags GORM para mapeamento DB: `gorm:"column:name;type:varchar(255)"`
  - Tags JSON para serialização: `json:"email"`
  - UUIDs como IDs primários: `ID uuid.UUID`

```go
// ✅ Exemplo
type User struct {
    ID        uuid.UUID  `gorm:"type:uuid;primaryKey;default:gen_random_uuid()" json:"id"`
    Email     string     `gorm:"uniqueIndex;not null" json:"email"`
    Name      string     `gorm:"type:varchar(255)" json:"name"`
    CreatedAt time.Time  `json:"created_at"`
    UpdatedAt time.Time  `json:"updated_at"`
}

func (User) TableName() string {
    return "auth.users" // Schema explícito
}
```

#### 2. Ports Layer (`internal/ports/`)

- **Responsabilidade**: Interfaces (contratos) entre camadas
- **Regras**:
  - Defina interfaces no consumer (quem usa), não no implementer
  - Prefira interfaces pequenas (1-3 métodos)
  - Aceite `context.Context` como primeiro parâmetro

```go
// ✅ Exemplo
type UserRepository interface {
    FindUserByEmail(ctx context.Context, email string) (*domain.User, error)
    CreateUser(ctx context.Context, user *domain.User) (*domain.User, error)
}

type AuthService interface {
    GenerateMagicLink(ctx context.Context, email, name string) error
    VerifyMagicLink(ctx context.Context, token string) (*domain.User, error)
}
```

#### 3. Repository Layer (`internal/repositories/`)

- **Responsabilidade**: Acesso a dados via GORM
- **Regras**:
  - Implementa interfaces definidas em `ports/`
  - Injeta `*gorm.DB` via construtor
  - Usa OpenTelemetry spans para tracing
  - Retorna `nil` para "not found", não erro

```go
// ✅ Pattern obrigatório
type GormUserRepository struct {
    db     *gorm.DB
    tracer trace.Tracer
}

func NewGormUserRepository(db *gorm.DB) *GormUserRepository {
    return &GormUserRepository{
        db:     db,
        tracer: otel.Tracer("user-repository"),
    }
}

func (r *GormUserRepository) FindUserByEmail(ctx context.Context, email string) (*domain.User, error) {
    ctx, span := r.tracer.Start(ctx, "UserRepository.FindUserByEmail")
    defer span.End()

    var user domain.User
    if err := r.db.WithContext(ctx).Where("email = ?", email).First(&user).Error; err != nil {
        if errors.Is(err, gorm.ErrRecordNotFound) {
            return nil, nil // ✅ Not found não é erro
        }
        return nil, err
    }
    return &user, nil
}
```

#### 4. Service Layer (`internal/services/`)

- **Responsabilidade**: Lógica de negócio, orquestração
- **Regras**:
  - Injeta dependências (repos, outros services) via construtor
  - Injeta `*zap.Logger` para logging
  - Usa custom errors de `pkg/errors/`
  - **Proibido**: Acesso direto ao banco de dados

```go
// ✅ Exemplo
type AuthService struct {
    userRepo     ports.UserRepository
    tokenRepo    ports.AuthTokenRepository
    emailService ports.EmailService
    logger       *zap.Logger
}

func NewAuthService(
    userRepo ports.UserRepository,
    tokenRepo ports.AuthTokenRepository,
    emailService ports.EmailService,
    logger *zap.Logger,
) *AuthService {
    return &AuthService{
        userRepo:     userRepo,
        tokenRepo:    tokenRepo,
        emailService: emailService,
        logger:       logger.With(zap.String("service", "auth")),
    }
}
```

#### 5. Handler Layer (`internal/handlers/`)

- **Responsabilidade**: Endpoints HTTP, request/response handling
- **Regras**:
  - Usa Gin context: `func (h *Handler) Method(c *gin.Context)`
  - Valida input com `c.ShouldBindJSON()` e tags `binding:"required,email"`
  - Delega lógica para services
  - Tratamento de erros centralizado via `ErrorHandler`
  - Status HTTP apropriados: 200 (OK), 201 (Created), 400 (Bad Request), 401 (Unauthorized), 404 (Not Found), 500 (Internal Error)

```go
// ✅ Pattern obrigatório
type AuthHandler struct {
    authService  ports.AuthService
    jwtService   ports.JWTService
    cfg          *config.Config
    errorHandler *ErrorHandler
}

func NewAuthHandler(
    authService ports.AuthService,
    jwtService ports.JWTService,
    cfg *config.Config,
    logger *zap.Logger,
) *AuthHandler {
    return &AuthHandler{
        authService:  authService,
        jwtService:   jwtService,
        cfg:          cfg,
        errorHandler: NewErrorHandler(logger),
    }
}

type MagicLinkRequest struct {
    Email string `json:"email" binding:"required,email"`
    Name  string `json:"name"`
}

func (h *AuthHandler) GenerateMagicLink(c *gin.Context) {
    var req MagicLinkRequest
    if err := c.ShouldBindJSON(&req); err != nil {
        h.errorHandler.HandleValidationError(c, err)
        return
    }

    if err := h.authService.GenerateMagicLink(c.Request.Context(), req.Email, req.Name); err != nil {
        h.errorHandler.HandleError(c, err, "generate_magic_link")
        return
    }

    c.JSON(http.StatusOK, gin.H{"message": "Magic link sent successfully"})
}
```

#### 6. Middleware Layer (`internal/middleware/`)

- **Responsabilidade**: Cross-cutting concerns (auth, logging, metrics, CORS, rate limiting)
- **Regras**:
  - Retorna `gin.HandlerFunc`
  - Chama `c.Next()` para continuar chain
  - Chama `c.Abort*()` para interromper (ex: auth failure)

```go
// ✅ Pattern obrigatório
func AuthMiddleware(jwtService *services.JWTService) gin.HandlerFunc {
    return func(c *gin.Context) {
        tokenString := extractToken(c)
        if tokenString == "" {
            c.AbortWithStatusJSON(401, gin.H{"error": "missing authorization"})
            return
        }

        user, err := jwtService.ValidateToken(c.Request.Context(), tokenString)
        if err != nil {
            c.AbortWithStatusJSON(401, gin.H{"error": "invalid token"})
            return
        }

        c.Set("userID", user.ID.String())
        c.Set("user", user)
        c.Next()
    }
}
```

## Padrões de Código Obrigatórios

### 1. Dependency Injection (DI)

- **Local**: `cmd/main.go` é o único lugar onde DI acontece
- **Pattern**: Constructor injection (NewXxx functions)
- **Proibido**: Service locators, global variables (exceto logger global opcional)

```go
// ✅ main.go
func main() {
    cfg, _ := config.LoadConfig(".")
    logger, _ := zap.NewProduction()
    defer logger.Sync()

    db, _ := database.NewClient(cfg, logger)

    // Repositories
    userRepo := repositories.NewGormUserRepository(db)
    tokenRepo := repositories.NewGormAuthTokenRepository(db)

    // Services
    emailService := services.NewResendEmailService(cfg, logger)
    authService := services.NewAuthService(userRepo, tokenRepo, emailService, logger)
    jwtService := services.NewJWTService(cfg, userRepo, refreshTokenRepo, logger)

    // Handlers
    authHandler := handlers.NewAuthHandler(authService, jwtService, cfg, logger)

    // Server setup
    router := setupRouter(authHandler, jwtService, logger)
    router.Run(":" + cfg.Port)
}
```

### 2. Error Handling

- **Custom Errors**: Defina em `pkg/errors/errors.go`
- **Pattern**: Wrap errors com contexto usando `fmt.Errorf("context: %w", err)`
- **Sentinel Errors**: Use `errors.New()` para erros de negócio conhecidos

```go
// ✅ pkg/errors/errors.go
var (
    ErrUserNotFound      = errors.New("user not found")
    ErrInvalidToken      = errors.New("invalid token")
    ErrTokenExpired      = errors.New("token expired")
    ErrInvalidCredentials = errors.New("invalid credentials")
)

// ✅ Em services
func (s *AuthService) VerifyMagicLink(ctx context.Context, token string) (*domain.User, error) {
    authToken, err := s.tokenRepo.FindValidToken(ctx, token)
    if err != nil {
        return nil, fmt.Errorf("failed to find token: %w", err)
    }
    if authToken == nil {
        return nil, apperrors.ErrInvalidToken
    }
    // ...
}

// ✅ Em handlers (via ErrorHandler)
func (h *ErrorHandler) HandleError(c *gin.Context, err error, operation string) {
    h.logger.Error("operation failed",
        zap.String("operation", operation),
        zap.Error(err),
    )

    switch {
    case errors.Is(err, apperrors.ErrUserNotFound):
        c.JSON(404, gin.H{"error": "user not found"})
    case errors.Is(err, apperrors.ErrInvalidToken):
        c.JSON(401, gin.H{"error": "invalid token"})
    default:
        c.JSON(500, gin.H{"error": "internal server error"})
    }
}
```

### 3. Context Propagation

- **Regra**: Sempre passe `context.Context` como primeiro parâmetro
- **Pattern**: Propague contexto da request HTTP até repository

```go
// ✅ Handler -> Service -> Repository
func (h *AuthHandler) GenerateMagicLink(c *gin.Context) {
    // Handler recebe Gin context
    err := h.authService.GenerateMagicLink(c.Request.Context(), email, name)
}

func (s *AuthService) GenerateMagicLink(ctx context.Context, email, name string) error {
    // Service propaga context
    user, err := s.userRepo.FindUserByEmail(ctx, email)
}

func (r *GormUserRepository) FindUserByEmail(ctx context.Context, email string) (*domain.User, error) {
    // Repository usa context com GORM
    err := r.db.WithContext(ctx).Where("email = ?", email).First(&user).Error
}
```

### 4. Configuration Management

- **Arquivo**: `.env` (development), variáveis de ambiente (production)
- **Pattern**: Struct com Viper + validação obrigatória

```go
// ✅ internal/config/config.go
type Config struct {
    Port            string        `mapstructure:"PORT"`
    DBSource        string        `mapstructure:"DB_SOURCE"`
    JWTSecret       string        `mapstructure:"JWT_SECRET"`
    AccessTokenTTL  time.Duration `mapstructure:"JWT_ACCESS_TOKEN_TTL"`
    RefreshTokenTTL time.Duration `mapstructure:"JWT_REFRESH_TOKEN_TTL"`
}

func LoadConfig(path string) (Config, error) {
    viper.AutomaticEnv()
    viper.SetConfigName(".env")
    viper.SetConfigType("env")
    viper.AddConfigPath(path)

    // Defaults
    viper.SetDefault("PORT", "3001")
    viper.SetDefault("JWT_ACCESS_TOKEN_TTL", "15m")

    viper.ReadInConfig() // Ignora erro se arquivo não existe

    var cfg Config
    if err := viper.Unmarshal(&cfg); err != nil {
        return cfg, err
    }

    return cfg, nil
}

func (c *Config) Validate() error {
    if c.JWTSecret == "" {
        return fmt.Errorf("JWT_SECRET is required")
    }
    if len(c.JWTSecret) < 32 {
        return fmt.Errorf("JWT_SECRET must be at least 32 characters")
    }
    if c.DBSource == "" {
        return fmt.Errorf("DB_SOURCE is required")
    }
    return nil
}
```

### 5. Graceful Shutdown

- **Obrigatório**: Todos os serviços devem implementar graceful shutdown

```go
// ✅ Pattern obrigatório em main.go
func main() {
    // ... setup ...

    srv := &http.Server{
        Addr:         ":" + cfg.Port,
        Handler:      router,
        ReadTimeout:  15 * time.Second,
        WriteTimeout: 15 * time.Second,
        IdleTimeout:  60 * time.Second,
    }

    // Start server em goroutine
    go func() {
        logger.Info("starting server", zap.String("port", cfg.Port))
        if err := srv.ListenAndServe(); err != nil && err != http.ErrServerClosed {
            logger.Fatal("server failed", zap.Error(err))
        }
    }()

    // Wait for interrupt signal
    ctx, stop := signal.NotifyContext(
        context.Background(),
        os.Interrupt,
        syscall.SIGTERM,
        syscall.SIGINT,
    )
    defer stop()

    <-ctx.Done()
    logger.Info("shutdown signal received")

    // Graceful shutdown com timeout
    shutdownCtx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
    defer cancel()

    if err := srv.Shutdown(shutdownCtx); err != nil {
        logger.Error("server forced to shutdown", zap.Error(err))
    }

    // Close database
    sqlDB, _ := db.DB()
    sqlDB.Close()

    logger.Info("server stopped gracefully")
}
```

## Middleware Stack Padrão

### Order de Middleware (Obrigatório)

```go
// ✅ Order correto
r := gin.New()

// 1. Métricas (primeiro para capturar tudo)
r.Use(middleware.PrometheusMiddleware())

// 2. Tracing (antes de logging para correlation IDs)
r.Use(otelgin.Middleware("service-name-tracer"))

// 3. Logging estruturado
r.Use(middleware.LoggingMiddleware(logger))

// 4. Recovery (panic handling)
r.Use(gin.Recovery())

// 5. CORS
r.Use(middleware.CORSMiddleware())

// 6. Rate limiting (opcional, em rotas específicas)
authGroup := r.Group("/api/v1/auth")
authGroup.Use(middleware.RateLimiter(rate.Every(time.Minute), 5))

// 7. Auth middleware (apenas em rotas protegidas)
sessionGroup := r.Group("/api/v1/session")
sessionGroup.Use(middleware.AuthMiddleware(jwtService))
```

## Endpoints Obrigatórios

### Health Check

```go
// ✅ Obrigatório em todos os serviços
r.GET("/health", func(c *gin.Context) {
    c.JSON(200, gin.H{
        "status": "healthy",
        "service": "auth-service",
        "timestamp": time.Now().Unix(),
    })
})
```

### Metrics

```go
// ✅ Obrigatório para Prometheus scraping
r.GET("/metrics", gin.WrapH(promhttp.Handler()))
```

## Code Style & Formatting

### Formatação

- **Obrigatório**: Use `gofmt` e `goimports` antes de commit
- **IDE**: Configure auto-format on save

### Naming Conventions

- **Pacotes**: lowercase, uma palavra (`handlers`, `services`, `middleware`)
- **Funções/Métodos**: PascalCase para exportadas, camelCase para privadas
- **Interfaces**: Sufixo `-er` quando possível (`Repository`, `Service`, `Handler`)
- **Constantes**: PascalCase ou UPPER_CASE para valores mágicos

## Anti-Patterns & Proibições

### ❌ NÃO FAÇA

1. **Global State**: Variáveis globais mutáveis (exceto logger configurado no main)
2. **fmt.Printf / log.Println**: Use Zap estruturado
3. **Panic em Business Logic**: Reserve panic para erros irrecuperáveis
4. **SQL Raw sem Context**: Sempre use `db.WithContext(ctx)`
5. **Ignorar Erros**: `result, _ := someFunc()` é proibido
6. **Magic Numbers**: Defina constantes com nomes descritivos
7. **Deus Objects**: Services com mais de 10 métodos devem ser quebrados
8. **Repository que Não Retorna nil para Not Found**: Retorne `nil` user e `nil` error
9. **Context em Structs**: `type Service struct { ctx context.Context }` é anti-pattern
10. **Service Locator Pattern**: Sempre use constructor injection
