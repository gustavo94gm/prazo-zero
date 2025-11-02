## Endpoints

### GET /health

Health check do serviço.

**Response:**

```json
{
  "status": "healthy",
  "service": "persons-service",
  "timestamp": 1672531200
}
```

### GET /metrics

Endpoint para scraping do Prometheus.

---

### GET /api/v1/users/:userId/preferences

Obtém as preferências do usuário.

**Headers:**

```
Authorization: Bearer <jwt_token>
```

**Response:**

```json
{
  "id": "uuid",
  "userId": "uuid",
  "theme": "light",
  "language": "pt-BR",
  "timezone": "America/Sao_Paulo",
  "additionalSettings": {},
  "createdAt": "2024-01-01T00:00:00Z",
  "updatedAt": "2024-01-01T00:00:00Z"
}
```

### POST /api/v1/users/:userId/preferences

Cria as preferências para um usuário.

**Headers:**

```
Authorization: Bearer <jwt_token>
Content-Type: application/json
```

**Body:**

```json
{
  "theme": "dark",
  "language": "en-US",
  "timezone": "America/New_York",
  "additionalSettings": {
    "notifications": true,
    "dateFormat": "MM/DD/YYYY"
  }
}
```

**Response:** 201 Created

```json
{
  "id": "uuid",
  "userId": "uuid",
  "theme": "dark",
  "language": "en-US",
  "timezone": "America/New_York",
  "additionalSettings": {
    "notifications": true,
    "dateFormat": "MM/DD/YYYY"
  },
  "createdAt": "2024-01-01T00:00:00Z",
  "updatedAt": "2024-01-01T00:00:00Z"
}
```

### PUT /api/v1/users/:userId/preferences

Atualiza as preferências do usuário. Se não existirem, cria automaticamente.

**Headers:**

```
Authorization: Bearer <jwt_token>
Content-Type: application/json
```

**Body:**

```json
{
  "theme": "auto",
  "language": "pt-BR"
}
```

**Response:** 200 OK

```json
{
  "id": "uuid",
  "userId": "uuid",
  "theme": "auto",
  "language": "pt-BR",
  "timezone": "America/Sao_Paulo",
  "additionalSettings": {},
  "createdAt": "2024-01-01T00:00:00Z",
  "updatedAt": "2024-01-01T12:00:00Z"
}
```
