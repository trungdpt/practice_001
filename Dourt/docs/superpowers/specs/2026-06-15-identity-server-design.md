# Identity Server — Design Spec

**Date:** 2026-06-15  
**Project:** Dourt / IdentityServer  
**Status:** Draft

## Overview

Standalone identity provider for the Dourt project ecosystem, using **ASP.NET Core Identity** + **OpenIddict** for token-based auth, with a **Clean Architecture** structure and Angular admin SPA for user/role management.

---

## 1. Solution Structure

```
Dourt/
└── IdentityServer/
    ├── Dourt.IdentityServer.slnx
    ├── global.json
    ├── Directory.Build.props
    │
    └── src/
        ├── IdentityServer.Domain/
        │   ├── IdentityServer.Domain.csproj
        │   └── Entities/
        │       ├── ApplicationUser.cs
        │       └── ApplicationRole.cs
        │
        ├── IdentityServer.Application/
        │   ├── IdentityServer.Application.csproj
        │   ├── Common/
        │   │   ├── Interfaces/
        │   │   └── Models/
        │   ├── Users/
        │   │   ├── Commands/
        │   │   └── Queries/
        │   └── Roles/
        │       ├── Commands/
        │       └── Queries/
        │
        ├── IdentityServer.Infrastructure/
        │   ├── IdentityServer.Infrastructure.csproj
        │   ├── Data/
        │   │   ├── AppDbContext.cs
        │   │   ├── Configurations/
        │   │   └── Migrations/
        │   ├── Identity/
        │   │   └── Services/
        │   └── OpenIddict/
        │
        ├── IdentityServer.Web/
        │   ├── IdentityServer.Web.csproj
        │   ├── Program.cs
        │   ├── Controllers/
        │   │   ├── AuthController.cs
        │   │   ├── UsersController.cs
        │   │   └── RolesController.cs
        │   └── appsettings.json
        │
        └── IdentityServer.Admin/
            ├── package.json
            ├── angular.json
            └── src/
                ├── app/
                │   ├── auth/
                │   ├── users/
                │   ├── roles/
                │   ├── dashboard/
                │   └── core/
                └── environments/
```

---

## 2. Technology Stack

| Layer | Technology |
|-------|-----------|
| Runtime | .NET 10 |
| Auth | ASP.NET Core Identity + OpenIddict |
| ORM | EF Core 10 (code-first) |
| Database | SQL Server (`localhost:1433`) |
| CQRS | MediatR |
| Mapping | AutoMapper |
| Validation | FluentValidation |
| Admin UI | Angular 22 + oidc-client-ts |

---

## 3. Database Schema

**Single `AppDbContext`** extending `IdentityDbContext<ApplicationUser, ApplicationRole, string>`.

### Identity Tables (auto-managed by ASP.NET Core Identity)
- `AspNetUsers` — extended columns: `FullName`, `AvatarUrl`, `IsActive`, `CreatedAt`, `LastLoginAt`
- `AspNetRoles`
- `AspNetUserRoles`
- `AspNetRoleClaims`
- `AspNetUserClaims`
- `AspNetUserLogins`
- `AspNetUserTokens`

### OpenIddict Tables (auto-managed by OpenIddict)
- `OpenIddictApplications`
- `OpenIddictAuthorizations`
- `OpenIddictScopes`
- `OpenIddictTokens`

### Custom Table
- `AuditLogs` — `Id` (Guid), `UserId` (string), `Action` (string), `EntityType` (string), `EntityId` (string), `OldValues` (string JSON), `NewValues` (string JSON), `Timestamp` (DateTime), `IpAddress` (string)

---

## 4. OpenIddict Configuration

- **Token endpoint:** `/connect/token`
- **Authorization endpoint:** `/connect/authorize`
- **Grant types:** `authorization_code`, `password`, `client_credentials`, `refresh_token`
- **Access token type:** JWT (signed, not encrypted)
- **Scopes:** `openid`, `profile`, `email`, `roles`, `admin-api`, `offline_access`
- **Client registration:** An admin client configured in appsettings with `client_credentials` + `password` grants

---

## 5. API Endpoints

### Public Endpoints (anonymous)

| Method | Path | Purpose |
|--------|------|---------|
| POST | `/api/auth/register` | Self-registration (email, password, name) |
| POST | `/connect/token` | Token issuance (OpenIddict) |
| POST | `/api/auth/forgot-password` | Request password reset |
| POST | `/api/auth/reset-password` | Execute password reset |

### Admin Endpoints (`admin-api` scope + Admin/Manager role)

| Method | Path | Purpose |
|--------|------|---------|
| GET | `/api/users` | List users (paginated, filtered) |
| GET | `/api/users/{id}` | Get user details |
| POST | `/api/users` | Admin-create user |
| PUT | `/api/users/{id}` | Update user profile |
| DELETE | `/api/users/{id}` | Soft-delete (deactivate) user |
| POST | `/api/users/{id}/lock` | Toggle lock/unlock |
| GET | `/api/roles` | List all roles |
| POST | `/api/roles` | Create role |
| PUT | `/api/roles/{id}` | Update role |
| DELETE | `/api/roles/{id}` | Delete role |
| POST | `/api/users/{id}/roles` | Assign/unassign roles |
| GET | `/api/audit-logs` | List audit logs (paginated, filtered) |
| GET | `/api/audit-logs/{entityType}/{entityId}` | Audit trail for specific entity |

---

## 6. Seed Data

On first run (or via migration), seed:
- **Roles:** `Admin`, `Manager`, `User`
- **Admin user:** `admin@dourt.com` with `Admin` role
- **OpenIddict application:** entry for the admin Angular SPA

---

## 7. Angular Admin SPA

**Directory:** `src/IdentityServer.Admin/`

### Pages
- `/login` — OIDC login via redirect or ROPC grant
- `/dashboard` — Stats summary (user count, active/locked breakdown)
- `/users` — Data table with search, pagination, create/edit/delete
- `/users/:id` — Profile detail, role assignment, audit history
- `/roles` — CRUD data table

### Auth Flow
1. Angular app uses `oidc-client-ts` to authenticate against the IdentityServer
2. Obtains `access_token` + `refresh_token`
3. `HttpInterceptor` attaches `Authorization: Bearer` to every request
4. On 401 response, attempts silent token refresh; if fails, redirect to `/login`

---

## 8. Configuration

**Connection string:**
```
Server=localhost,1433;Database=DourtIdentity;User Id=sa;Password=Trung@123;Encrypt=False;TrustServerCertificate=True;
```

**appsettings.json** structure:
```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=localhost,1433;..."
  },
  "OpenIddict": {
    "Applications": [
      {
        "ClientId": "dourt-admin",
        "DisplayName": "Dourt Admin SPA",
        "RedirectUris": ["http://localhost:4200/callback"],
        "PostLogoutRedirectUris": ["http://localhost:4200"],
        "ClientSecret": "generated-secret",
        "Permissions": ["ept:token", "gt:password", "gt:refresh_token"]
      }
    ]
  }
}
```

---

## 9. Migration Strategy

- EF Core migrations generated via `dotnet ef migrations add` targeting the Infrastructure project
- Seed data executed via `AppDbContextSeed` called in `Program.cs`
- Migrations run automatically at startup in development (`app.Database.Migrate()`)

---

## 10. Audit Logging

- All admin CRUD operations on users and roles write to `AuditLogs` table
- Captures: who did it, what action, old/new values (JSON), IP address, timestamp
- Implemented as a MediatR pipeline behavior in Application layer
- Audit log queries exposed via `/api/audit-logs` endpoint

---

## 11. Error Handling

- FluentValidation for request validation
- Global exception middleware returning RFC 7807 problem details
- OpenIddict errors returned as standard OAuth2 error responses

---

## 12. Security

- Passwords hashed via ASP.NET Core Identity (PBKDF2, auto-configured)
- JWT tokens signed with asymmetric key (development: dev cert, production: Azure Key Vault or cert)
- CORS restricted to known origins
- Rate limiting on auth endpoints (register, forgot-password)
- Account lockout after 5 failed attempts
