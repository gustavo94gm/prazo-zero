## Endpoints da API

### Gerenciamento de Empresas

#### Criar Empresa

- **Método**: POST
- **Caminho**: `/api/companies`
- **Descrição**: Cria uma nova empresa
- **Request Body**:
  ```json
  {
    "name": "New Company"
  }
  ```
- **Response**:
  ```json
  {
    "id": "uuid",
    "name": "New Company",
    "owner_id": "user_id",
    "status": "active",
    "created_at": "2023-01-01T00:00:00Z",
    "updated_at": "2023-01-01T00:00:00Z"
  }
  ```

#### Obter Empresa

- **Método**: GET
- **Caminho**: `/api/companies/{id}`
- **Descrição**: Obtém detalhes de uma empresa específica
- **Response**:
  ```json
  {
    "id": "uuid",
    "name": "Company Name",
    "owner_id": "user_id",
    "status": "active",
    "settings": {},
    "created_at": "2023-01-01T00:00:00Z",
    "updated_at": "2023-01-01T00:00:00Z"
  }
  ```

#### Atualizar Empresa

- **Método**: PUT
- **Caminho**: `/api/companies/{id}`
- **Descrição**: Atualiza os dados da empresa
- **Request Body**:
  ```json
  {
    "name": "Updated Company Name",
    "settings": {
      "notification_days_before_expiry": 7,
      "awise_branches": ["branch-id-1", "branch-id-2"],
      "awise_processing": false
    },
    "awise_api_token": "token123",
    "awise_branch": "branch-id",
    "awise_disconnect": false
  }
  ```
- **Response**:
  ```json
  {
    "id": "uuid",
    "name": "Updated Company Name",
    "owner_id": "user_id",
    "status": "active",
    "settings": {
      "notification_days_before_expiry": 7,
      "awise_branches": ["branch-id-1", "branch-id-2"],
      "awise_processing": false
    },
    "awise_company": "company-id",
    "awise_branch": "branch-id",
    "created_at": "2023-01-01T00:00:00Z",
    "updated_at": "2023-01-01T00:00:00Z"
  }
  ```

**Estrutura do campo settings**:

- `notification_days_before_expiry` (número): Número de dias antes do vencimento do produto para envio de notificações
- `awise_branches` (array): Lista de IDs das filiais AWISE para empresas com múltiplas filiais
- `awise_processing` (booleano): Indica que o processamento do token AWISE está em andamento

#### Excluir Empresa

- **Método**: DELETE
- **Caminho**: `/api/companies/{id}`
- **Descrição**: Exclui uma empresa (remoção lógica)
- **Resposta**: 204 Sem Conteúdo

### Gerenciamento de Membros

#### Listar Membros

- **Método**: GET
- **Caminho**: `/api/companies/{id}/members`
- **Descrição**: Obtém todos os membros de uma empresa
- **Query Parameters**:
  - `page` (int, optional)
  - `limit` (int, optional)
  - `search` (string, optional)
- **Response**:
  ```json
  {
    "data": [
      {
        "id": "uuid",
        "company_id": "uuid",
        "user_id": "user_id",
        "email": "user@example.com",
        "display_name": "User Name",
        "status": "active",
        "joined_at": "2023-01-01T00:00Z",
        "created_at": "2023-01-01T00:00Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 1
    }
  }
  ```

#### Adicionar Membro

- **Método**: POST
- **Caminho**: `/api/companies/{id}/members`
- **Descrição**: Adiciona um novo membro à empresa
- **Request Body**:
  ```json
  {
    "user_id": "user_id",
    "email": "user@example.com",
    "display_name": "User Name"
  }
  ```
- **Response**:
  ```json
  {
    "id": "uuid",
    "company_id": "uuid",
    "user_id": "user_id",
    "email": "user@example.com",
    "display_name": "User Name",
    "status": "active",
    "joined_at": "2023-01-01T00:00Z",
    "created_at": "2023-01-01T00:00:00Z"
  }
  ```

#### Atualizar Membro

- **Método**: PUT
- **Caminho**: `/api/companies/{id}/members/{member_id}`
- **Descrição**: Atualiza os dados de um membro
- **Request Body**:
  ```json
  {
    "display_name": "Updated Name",
    "status": "inactive"
  }
  ```
- **Response**:
  ```json
  {
    "id": "uuid",
    "company_id": "uuid",
    "user_id": "user_id",
    "email": "user@example.com",
    "display_name": "Updated Name",
    "status": "inactive",
    "joined_at": "2023-01-01T00:00:00Z",
    "created_at": "2023-01-01T00:00:00Z",
    "updated_at": "2023-01-01T00:00:00Z"
  }
  ```

#### Remover Membro

- **Método**: DELETE
- **Caminho**: `/api/companies/{id}/members/{member_id}`
- **Descrição**: Remove um membro da empresa
- **Resposta**: 204 Sem Conteúdo

### Gerenciamento de Convites

#### Criar Convite

- **Método**: POST
- **Caminho**: `/api/companies/{id}/invites`
- **Descrição**: Cria um novo convite
- **Request Body**:
  ```json
  {
    "email": "invitee@example.com"
  }
  ```
- **Response**:
  ```json
  {
    "id": "uuid",
    "company_id": "uuid",
    "email": "invitee@example.com",
    "invited_by": "user_id",
    "status": "pending",
    "expires_at": "2023-01-08T0:00:00Z",
    "created_at": "2023-01-01T00:00:00Z"
  }
  ```

#### Listar Convites

- **Método**: GET
- **Caminho**: `/api/companies/{id}/invites`
- **Descrição**: Obtém todos os convites de uma empresa
- **Query Parameters**:
- `page` (int, optional)
- `limit` (int, optional)
- `status` (string, optional)
- **Response**:
  ```json
  {
    "data": [
      {
        "id": "uuid",
        "company_id": "uuid",
        "email": "invitee@example.com",
        "invited_by": "user_id",
        "status": "pending",
        "expires_at": "2023-01-08T00:00Z",
        "created_at": "2023-01-01T00:00:00Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 1
    }
  }
  ```

#### Revogar Convite

- **Método**: DELETE
- **Caminho**: `/api/companies/{id}/invites/{invite_id}`
- **Descrição**: Revoga um convite
- **Resposta**: 204 Sem Conteúdo

#### Aceitar Convite

- **Método**: POST
- **Caminho**: `/api/invites/{token}/accept`
- **Descrição**: Aceita um convite
- **Resposta**: 204 Sem Conteúdo
