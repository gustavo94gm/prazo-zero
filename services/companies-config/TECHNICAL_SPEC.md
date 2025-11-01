# Persons-Config Service Technical Specification

This document outlines the technical specifications for the persons-config service, which handles company management, member management, and invitation functionality.

## Service Overview

The persons-config service is a Go-based microservice that provides RESTful APIs for managing companies, company members, and invitations. It integrates with the existing authentication system and database service.

## Architecture

### Technology Stack

- Language: Go
- Framework: Standard library with Gorilla Mux for routing
- Database: PostgreSQL (via existing database service)
- Authentication: None (public access)

### Directory Structure

```
services/persons-config/
├── go.mod
├── go.sum
├── cmd/
│   └── main.go              # Application entry point
├── internal/
│   ├── config/
│   │   └── config.go        # Configuration loading
│   ├── handlers/
│   │   ├── company_handlers.go
│   │   ├── member_handlers.go
│   │   ├── invite_handlers.go
│   │   └── server.go        # HTTP server setup
│   ├── services/
│   │   ├── company_service.go
│   │   ├── member_service.go
│   │   └── invite_service.go
│   ├── repositories/
│   │   ├── company_repository.go
│   │   ├── member_repository.go
│   │   └── invite_repository.go
│   ├── middleware/
│   │   └── auth.go          # Authentication middleware
│   └── models/
│       ├── company.go
│       ├── member.go
│       └── invite.go

```

## Dependencies

### Go Modules (go.mod)

For dependency management, use go get <package> to add new dependencies. The go.mod file will be automatically updated.

## Data Models

### Company Model

```go
type Company struct {
    ID        uuid.UUID      `json:"id" gorm:"type:uuid;primary_key;default:gen_random_uuid()"`
    Name      string         `json:"name" gorm:"not null"`
    OwnerID   string         `json:"owner_id" gorm:"not null"`
    Status    string         `json:"status" gorm:"default:'active'"`
    Settings  json.RawMessage `json:"settings" gorm:"type:jsonb"`
    APIKeyHash string        `json:"-" gorm:"column:api_key_hash"`
    CreatedAt time.Time      `json:"created_at"`
    UpdatedAt time.Time      `json:"updated_at"`
}
```

### CompanyMember Model

```go
type CompanyMember struct {
    ID          uuid.UUID `json:"id" gorm:"type:uuid;primary_key;default:gen_random_uuid()"`
    CompanyID   uuid.UUID `json:"company_id" gorm:"not null;index"`
    UserID      string    `json:"user_id" gorm:"not null"`
    Email       string    `json:"email" gorm:"not null"`
    DisplayName string    `json:"display_name"`
    Status      string    `json:"status" gorm:"default:'active'"`
    JoinedAt    time.Time `json:"joined_at"`
    InvitedBy   string    `json:"invited_by"`
    InvitedAt   time.Time `json:"invited_at"`
    CreatedAt   time.Time `json:"created_at"`
    UpdatedAt   time.Time `json:"updated_at"`
}
```

### CompanyInvite Model

```go
type CompanyInvite struct {
    ID          uuid.UUID `json:"id" gorm:"type:uuid;primary_key;default:gen_random_uuid()"`
    CompanyID   uuid.UUID `json:"company_id" gorm:"not null;index"`
    Email       string    `json:"email" gorm:"not null"`
    InvitedBy   string    `json:"invited_by" gorm:"not null"`
    InviteToken string    `json:"-" gorm:"uniqueIndex"`
    Status      string    `json:"status" gorm:"default:'pending'"`
    ExpiresAt   time.Time `json:"expires_at" gorm:"not null"`
    AcceptedAt  time.Time `json:"accepted_at"`
    CreatedAt   time.Time `json:"created_at"`
}
```

## API Endpoints

### Company Management

#### List Companies

- **Method**: GET
- **Path**: `/api/companies`
- **Description**: Get all companies for the authenticated user
- **Query Parameters**:
  - `page` (int, optional): Page number for pagination
  - `limit` (int, optional): Number of items per page
  - `search` (string, optional): Search term for company names
- **Response**:
  ```json
  {
    "data": [
      {
        "id": "uuid",
        "name": "Company Name",
        "owner_id": "user_id",
        "status": "active",
        "created_at": "2023-01-01T00:00:00Z",
        "updated_at": "2023-01-01T00:00:00Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 1
    }
  }
  ```

#### Create Company

- **Method**: POST
- **Path**: `/api/companies`
- **Description**: Create a new company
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

#### Get Company

- **Method**: GET
- **Path**: `/api/companies/{id}`
- **Description**: Get details of a specific company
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

#### Update Company

- **Method**: PUT
- **Path**: `/api/companies/{id}`
- **Description**: Update company details
- **Request Body**:
  ```json
  {
    "name": "Updated Company Name",
    "settings": {
      "notifications": true
    }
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
      "notifications": true
    },
    "created_at": "2023-01-01T00:00:00Z",
    "updated_at": "2023-01-01T00:00Z"
  }
  ```

#### Delete Company

- **Method**: DELETE
- **Path**: `/api/companies/{id}`
- **Description**: Delete a company (soft delete)
- **Response**: 204 No Content

### Member Management

#### List Members

- **Method**: GET
- **Path**: `/api/companies/{id}/members`
- **Description**: Get all members of a company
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

#### Add Member

- **Method**: POST
- **Path**: `/api/companies/{id}/members`
- **Description**: Add a new member to a company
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

#### Update Member

- **Method**: PUT
- **Path**: `/api/companies/{id}/members/{member_id}`
- **Description**: Update member details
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

#### Remove Member

- **Method**: DELETE
- **Path**: `/api/companies/{id}/members/{member_id}`
- **Description**: Remove a member from a company
- **Response**: 204 No Content

### Invitation Management

#### Create Invitation

- **Method**: POST
- **Path**: `/api/companies/{id}/invites`
- **Description**: Create a new invitation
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

#### List Invitations

- **Method**: GET
- **Path**: `/api/companies/{id}/invites`
- **Description**: Get all invitations for a company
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

#### Revoke Invitation

- **Method**: DELETE
- **Path**: `/api/companies/{id}/invites/{invite_id}`
- **Description**: Revoke an invitation
- **Response**: 204 No Content

#### Get Invitation

- **Method**: GET
- **Path**: `/api/invites/{token}`
- **Description**: Get invitation details by token
- **Response**:
  ```json
  {
    "id": "uuid",
    "company_id": "uuid",
    "company_name": "Company Name",
    "email": "invitee@example.com",
    "invited_by": "User Name",
    "status": "pending",
    "expires_at": "2023-01-08T00:00Z",
    "created_at": "2023-01-01T00:00:00Z"
  }
  ```

#### Accept Invitation

- **Method**: POST
- **Path**: `/api/invites/{token}/accept`
- **Description**: Accept an invitation
- **Response**: 204 No Content

## Service Layer

### CompanyService

- `ListCompanies(userID string, page, limit int, search string) ([]Company, error)`
- `CreateCompany(name, ownerID string) (Company, error)`
- `GetCompany(id string) (Company, error)`
- `UpdateCompany(id string, updates map[string]interface{}) (Company, error)`
- `DeleteCompany(id string) error`

### MemberService

- `ListMembers(companyID string, page, limit int, search string) ([]CompanyMember, error)`
- `AddMember(companyID, userID, email, displayName string) (CompanyMember, error)`
- `UpdateMember(companyID, memberID string, updates map[string]interface{}) (CompanyMember, error)`
- `RemoveMember(companyID, memberID string) error`

### InviteService

- `CreateInvite(companyID, email, invitedBy string) (CompanyInvite, error)`
- `ListInvites(companyID string, page, limit int, status string) ([]CompanyInvite, error)`
- `RevokeInvite(companyID, inviteID string) error`
- `GetInviteByToken(token string) (CompanyInvite, error)`
- `AcceptInvite(token string, userID string) error`

## Repository Layer

### CompanyRepository

- `List(userID string, page, limit int, search string) ([]Company, error)`
- `Create(company *Company) error`
- `GetByID(id string) (Company, error)`
- `Update(company *Company) error`
- `Delete(id string) error`
- `Count(userID string, search string) (int64, error)`

### MemberRepository

- `List(companyID string, page, limit int, search string) ([]CompanyMember, error)`
- `Create(member *CompanyMember) error`
- `GetByID(id string) (CompanyMember, error)`
- `Update(member *CompanyMember) error`
- `Delete(id string) error`
- `Count(companyID string, search string) (int64, error)`
- `GetByUserIDAndCompany(userID, companyID string) (CompanyMember, error)`

### InviteRepository

- `Create(invite *CompanyInvite) error`
- `List(companyID string, page, limit int, status string) ([]CompanyInvite, error)`
- `GetByID(id string) (CompanyInvite, error)`
- `GetByToken(token string) (CompanyInvite, error)`
- `Update(invite *CompanyInvite) error`
- `Delete(id string) error`
- `Count(companyID string, status string) (int64, error)`
