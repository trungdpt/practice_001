# Identity Server Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a standalone Identity Server with ASP.NET Core Identity + OpenIddict using Clean Architecture, with an Angular admin SPA for user/role management.

**Architecture:** Clean Architecture with 4 .NET projects (Domain, Application, Infrastructure, Web) + Angular admin SPA. OpenIddict + Identity share a single combined DbContext. Seed data via `IHostedService`. CQRS via MediatR for the user/role management API. Audit logging via MediatR pipeline behavior.

**Tech Stack:** .NET 10, ASP.NET Core Identity, OpenIddict 7.x, EF Core 10, SQL Server, MediatR, Angular 22, oidc-client-ts

---

## File Structure

```
IdentityServer/
├── Dourt.IdentityServer.slnx
├── global.json
├── Directory.Build.props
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
    │   │   │   ├── IApplicationDbContext.cs
    │   │   │   └── IAuditLogService.cs
    │   │   ├── Models/
    │   │   │   ├── PagedResult.cs
    │   │   │   └── AuditEntry.cs
    │   │   └── Behaviours/
    │   │       └── AuditLogBehaviour.cs
    │   ├── Users/
    │   │   ├── Commands/
    │   │   │   ├── CreateUserCommand.cs
    │   │   │   ├── UpdateUserCommand.cs
    │   │   │   ├── DeleteUserCommand.cs
    │   │   │   └── LockUserCommand.cs
    │   │   ├── Queries/
    │   │   │   ├── GetUsersQuery.cs
    │   │   │   └── GetUserQuery.cs
    │   │   └── UserDto.cs
    │   ├── Roles/
    │   │   ├── Commands/
    │   │   │   ├── CreateRoleCommand.cs
    │   │   │   ├── UpdateRoleCommand.cs
    │   │   │   └── DeleteRoleCommand.cs
    │   │   ├── Queries/
    │   │   │   ├── GetRolesQuery.cs
    │   │   │   └── GetRoleQuery.cs
    │   │   └── RoleDto.cs
    │   ├── AuditLogs/
    │   │   ├── AuditLogDto.cs
    │   │   └── Queries/
    │   │       ├── GetAuditLogsQuery.cs
    │   │       └── GetAuditLogsByEntityQuery.cs
    │   └── DependencyInjection.cs
    │
    ├── IdentityServer.Infrastructure/
    │   ├── IdentityServer.Infrastructure.csproj
    │   ├── Data/
    │   │   ├── AppDbContext.cs
    │   │   ├── AppDbContextSeed.cs
    │   │   └── Configurations/
    │   │       └── AuditLogConfiguration.cs
    │   ├── Identity/
    │   │   └── Services/
    │   │       └── AuditLogService.cs
    │   ├── OpenIddict/
    │   │   └── OpenIddictRequestStore.cs   
    │   └── DependencyInjection.cs
    │
    ├── IdentityServer.Web/
    │   ├── IdentityServer.Web.csproj
    │   ├── Program.cs
    │   ├── appsettings.json
    │   ├── appsettings.Development.json
    │   └── Controllers/
    │       ├── AuthController.cs
    │       ├── UsersController.cs
    │       ├── RolesController.cs
    │       └── AuditLogsController.cs
    │
    └── IdentityServer.Admin/
        ├── package.json
        ├── angular.json
        ├── tsconfig.json
        ├── tsconfig.app.json
        └── src/
            ├── index.html
            ├── main.ts
            ├── styles.scss
            └── app/
                ├── app.config.ts
                ├── app.routes.ts
                ├── app.ts
                ├── app.scss
                ├── auth/
                │   ├── auth.service.ts
                │   ├── auth.guard.ts
                │   └── auth.interceptor.ts
                ├── core/
                │   ├── api.service.ts
                │   └── models.ts
                ├── dashboard/
                │   ├── dashboard.ts
                │   └── dashboard.html
                ├── users/
                │   ├── user-list.ts
                │   ├── user-list.html
                │   ├── user-detail.ts
                │   ├── user-detail.html
                │   ├── user-form.ts
                │   └── user-form.html
                └── roles/
                    ├── role-list.ts
                    ├── role-list.html
                    ├── role-form.ts
                    └── role-form.html
```

---

### Task 1: Solution Scaffolding

**Files:**
- Create: `IdentityServer/global.json`
- Create: `IdentityServer/Directory.Build.props`
- Create: `IdentityServer/Dourt.IdentityServer.slnx`
- Create: `IdentityServer/src/IdentityServer.Domain/IdentityServer.Domain.csproj`
- Create: `IdentityServer/src/IdentityServer.Application/IdentityServer.Application.csproj`
- Create: `IdentityServer/src/IdentityServer.Infrastructure/IdentityServer.Infrastructure.csproj`
- Create: `IdentityServer/src/IdentityServer.Web/IdentityServer.Web.csproj`

- [ ] **Step 1: Create directory structure**

```bash
mkdir -p IdentityServer/src/IdentityServer.Domain/Entities
mkdir -p IdentityServer/src/IdentityServer.Application/{Common/{Interfaces,Models,Behaviours},Users/{Commands,Queries},Roles/{Commands,Queries},AuditLogs/Queries}
mkdir -p IdentityServer/src/IdentityServer.Infrastructure/{Data/Configurations,Identity/Services,OpenIddict}
mkdir -p IdentityServer/src/IdentityServer.Web/Controllers
mkdir -p IdentityServer/src/IdentityServer.Admin/src/app/{auth,core,dashboard,users,roles}
```

- [ ] **Step 2: Create global.json**

Create `IdentityServer/global.json`:

```json
{
  "sdk": {
    "version": "10.0.100",
    "rollForward": "latestFeature"
  }
}
```

- [ ] **Step 3: Create Directory.Build.props**

Create `IdentityServer/Directory.Build.props`:

```xml
<Project>
  <PropertyGroup>
    <TargetFramework>net10.0</TargetFramework>
    <Nullable>enable</Nullable>
    <ImplicitUsings>enable</ImplicitUsings>
  </PropertyGroup>
</Project>
```

- [ ] **Step 4: Create Domain csproj**

Create `IdentityServer/src/IdentityServer.Domain/IdentityServer.Domain.csproj`:

```xml
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <RootNamespace>Dourt.IdentityServer.Domain</RootNamespace>
    <AssemblyName>Dourt.IdentityServer.Domain</AssemblyName>
  </PropertyGroup>

  <ItemGroup>
    <PackageReference Include="Microsoft.Extensions.Identity.Stores" Version="10.0.9" />
  </ItemGroup>
</Project>
```

- [ ] **Step 5: Create Application csproj**

Create `IdentityServer/src/IdentityServer.Application/IdentityServer.Application.csproj`:

```xml
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <RootNamespace>Dourt.IdentityServer.Application</RootNamespace>
    <AssemblyName>Dourt.IdentityServer.Application</AssemblyName>
  </PropertyGroup>

  <ItemGroup>
    <PackageReference Include="FluentValidation.DependencyInjectionExtensions" Version="11.11.0" />
    <PackageReference Include="MediatR" Version="12.4.1" />
    <PackageReference Include="Microsoft.Extensions.Identity.Core" Version="10.0.9" />
    <PackageReference Include="Microsoft.EntityFrameworkCore" Version="10.0.9" />
    <PackageReference Include="Microsoft.Extensions.Logging.Abstractions" Version="10.0.9" />
  </ItemGroup>

  <ItemGroup>
    <ProjectReference Include="..\IdentityServer.Domain\IdentityServer.Domain.csproj" />
  </ItemGroup>
</Project>
```

- [ ] **Step 6: Create Infrastructure csproj**

Create `IdentityServer/src/IdentityServer.Infrastructure/IdentityServer.Infrastructure.csproj`:

```xml
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <RootNamespace>Dourt.IdentityServer.Infrastructure</RootNamespace>
    <AssemblyName>Dourt.IdentityServer.Infrastructure</AssemblyName>
  </PropertyGroup>

  <ItemGroup>
    <PackageReference Include="Microsoft.AspNetCore.Identity.EntityFrameworkCore" Version="10.0.9" />
    <PackageReference Include="Microsoft.EntityFrameworkCore.SqlServer" Version="10.0.9" />
    <PackageReference Include="Microsoft.EntityFrameworkCore.Tools" Version="10.0.9">
      <PrivateAssets>all</PrivateAssets>
      <IncludeAssets>runtime; build; native; contentfiles; analyzers; buildtransitive</IncludeAssets>
    </PackageReference>
    <PackageReference Include="OpenIddict.EntityFrameworkCore" Version="7.4.0" />
  </ItemGroup>

  <ItemGroup>
    <ProjectReference Include="..\IdentityServer.Application\IdentityServer.Application.csproj" />
  </ItemGroup>
</Project>
```

- [ ] **Step 7: Create Web csproj**

Create `IdentityServer/src/IdentityServer.Web/IdentityServer.Web.csproj`:

```xml
<Project Sdk="Microsoft.NET.Sdk.Web">
  <PropertyGroup>
    <RootNamespace>Dourt.IdentityServer.Web</RootNamespace>
    <AssemblyName>Dourt.IdentityServer.Web</AssemblyName>
  </PropertyGroup>

  <ItemGroup>
    <PackageReference Include="OpenIddict.AspNetCore" Version="7.4.0" />
    <PackageReference Include="Microsoft.AspNetCore.OpenApi" Version="10.0.9" />
  </ItemGroup>

  <ItemGroup>
    <ProjectReference Include="..\IdentityServer.Infrastructure\IdentityServer.Infrastructure.csproj" />
  </ItemGroup>
</Project>
```

- [ ] **Step 8: Create solution file**

Create `IdentityServer/Dourt.IdentityServer.slnx`:

```xml
<Solution>
  <Project Path="src\IdentityServer.Domain\IdentityServer.Domain.csproj" />
  <Project Path="src\IdentityServer.Application\IdentityServer.Application.csproj" />
  <Project Path="src\IdentityServer.Infrastructure\IdentityServer.Infrastructure.csproj" />
  <Project Path="src\IdentityServer.Web\IdentityServer.Web.csproj" />
</Solution>
```

- [ ] **Step 9: Verify build**

```bash
dotnet build --configuration Release
```

Expected: Build succeeds with 4 projects, no errors.

- [ ] **Step 10: Commit**

```bash
git add IdentityServer/
git commit -m "feat: scaffold IdentityServer solution structure with Clean Architecture"
```

---

### Task 2: Domain Layer — Entities

**Files:**
- Create: `IdentityServer/src/IdentityServer.Domain/Entities/ApplicationUser.cs`
- Create: `IdentityServer/src/IdentityServer.Domain/Entities/ApplicationRole.cs`

- [ ] **Step 1: Create ApplicationUser entity**

Create `IdentityServer/src/IdentityServer.Domain/Entities/ApplicationUser.cs`:

```csharp
using Microsoft.AspNetCore.Identity;

namespace Dourt.IdentityServer.Domain.Entities;

public class ApplicationUser : IdentityUser
{
    public string? FullName { get; set; }
    public string? AvatarUrl { get; set; }
    public bool IsActive { get; set; } = true;
    public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.UtcNow;
    public DateTimeOffset? LastLoginAt { get; set; }
}
```

- [ ] **Step 2: Create ApplicationRole entity**

Create `IdentityServer/src/IdentityServer.Domain/Entities/ApplicationRole.cs`:

```csharp
using Microsoft.AspNetCore.Identity;

namespace Dourt.IdentityServer.Domain.Entities;

public class ApplicationRole : IdentityRole
{
}
```

- [ ] **Step 3: Verify build**

```bash
dotnet build --configuration Release
```

Expected: Build succeeds.

- [ ] **Step 4: Commit**

```bash
git add IdentityServer/src/IdentityServer.Domain/
git commit -m "feat: add ApplicationUser and ApplicationRole entities"
```

---

### Task 3: Application Layer — Common Interfaces & Models

**Files:**
- Create: `IdentityServer/src/IdentityServer.Application/Common/Interfaces/IApplicationDbContext.cs`
- Create: `IdentityServer/src/IdentityServer.Application/Common/Interfaces/IAuditLogService.cs`
- Create: `IdentityServer/src/IdentityServer.Application/Common/Models/PagedResult.cs`
- Create: `IdentityServer/src/IdentityServer.Application/Common/Models/AuditEntry.cs`
- Create: `IdentityServer/src/IdentityServer.Application/Common/Behaviours/AuditLogBehaviour.cs`
- Create: `IdentityServer/src/IdentityServer.Application/DependencyInjection.cs`

- [ ] **Step 1: Create IApplicationDbContext**

Create `IdentityServer/src/IdentityServer.Application/Common/Interfaces/IApplicationDbContext.cs`:

```csharp
using Microsoft.EntityFrameworkCore;
using Dourt.IdentityServer.Domain.Entities;

namespace Dourt.IdentityServer.Application.Common.Interfaces;

public interface IApplicationDbContext
{
    DbSet<AuditLog> AuditLogs { get; }
    Task<int> SaveChangesAsync(CancellationToken cancellationToken = default);
}
```

- [ ] **Step 2: Create IAuditLogService**

Create `IdentityServer/src/IdentityServer.Application/Common/Interfaces/IAuditLogService.cs`:

```csharp
namespace Dourt.IdentityServer.Application.Common.Interfaces;

public interface IAuditLogService
{
    Task LogAsync(
        string userId,
        string action,
        string entityType,
        string? entityId,
        string? oldValues,
        string? newValues,
        string? ipAddress,
        CancellationToken cancellationToken = default);
}
```

- [ ] **Step 3: Create PagedResult**

Create `IdentityServer/src/IdentityServer.Application/Common/Models/PagedResult.cs`:

```csharp
namespace Dourt.IdentityServer.Application.Common.Models;

public class PagedResult<T>
{
    public IReadOnlyList<T> Items { get; set; } = [];
    public int TotalCount { get; set; }
    public int Page { get; set; }
    public int PageSize { get; set; }
    public int TotalPages => (int)Math.Ceiling(TotalCount / (double)PageSize);
}
```

- [ ] **Step 4: Create AuditEntry**

Create `IdentityServer/src/IdentityServer.Application/Common/Models/AuditEntry.cs`:

```csharp
namespace Dourt.IdentityServer.Application.Common.Models;

public class AuditEntry
{
    public string Action { get; set; } = string.Empty;
    public string EntityType { get; set; } = string.Empty;
    public string? EntityId { get; set; }
    public string? OldValues { get; set; }
    public string? NewValues { get; set; }
}
```

- [ ] **Step 5: Create AuditLogBehaviour (MediatR pipeline)**

Create `IdentityServer/src/IdentityServer.Application/Common/Behaviours/AuditLogBehaviour.cs`:

```csharp
using System.Text.Json;
using MediatR;
using Microsoft.Extensions.Logging;
using Dourt.IdentityServer.Application.Common.Interfaces;

namespace Dourt.IdentityServer.Application.Common.Behaviours;

public class AuditLogBehaviour<TRequest, TResponse> : IPipelineBehavior<TRequest, TResponse>
    where TRequest : IRequest<TResponse>
{
    private readonly IAuditLogService _auditLogService;
    private readonly ILogger<AuditLogBehaviour<TRequest, TResponse>> _logger;

    public AuditLogBehaviour(IAuditLogService auditLogService, ILogger<AuditLogBehaviour<TRequest, TResponse>> logger)
    {
        _auditLogService = auditLogService;
        _logger = logger;
    }

    public async Task<TResponse> Handle(TRequest request, RequestHandlerDelegate<TResponse> next, CancellationToken cancellationToken)
    {
        if (request is not IAuditable auditableRequest)
            return await next();

        var response = await next();

        try
        {
            await _auditLogService.LogAsync(
                auditableRequest.UserId,
                auditableRequest.Action,
                auditableRequest.EntityType,
                auditableRequest.EntityId,
                auditableRequest.OldValues,
                auditableRequest.NewValues,
                auditableRequest.IpAddress,
                cancellationToken);
        }
        catch (Exception ex)
        {
            _logger.LogWarning(ex, "Audit log failed for {Action}", auditableRequest.Action);
        }

        return response;
    }
}
```

- [ ] **Step 6: Create IAuditable interface**

Insert into `IdentityServer/src/IdentityServer.Application/Common/Interfaces/IAuditable.cs`:

```csharp
namespace Dourt.IdentityServer.Application.Common.Interfaces;

public interface IAuditable
{
    string UserId { get; }
    string Action { get; }
    string EntityType { get; }
    string? EntityId { get; }
    string? OldValues { get; }
    string? NewValues { get; }
    string? IpAddress { get; }
}
```

- [ ] **Step 7: Create Application DI registration**

Create `IdentityServer/src/IdentityServer.Application/DependencyInjection.cs`:

```csharp
using System.Reflection;
using FluentValidation;
using MediatR;
using Microsoft.Extensions.DependencyInjection;
using Dourt.IdentityServer.Application.Common.Behaviours;

namespace Dourt.IdentityServer.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddApplication(this IServiceCollection services)
    {
        services.AddMediatR(cfg =>
        {
            cfg.RegisterServicesFromAssembly(Assembly.GetExecutingAssembly());
            cfg.AddOpenBehavior(typeof(AuditLogBehaviour<,>));
        });

        services.AddValidatorsFromAssembly(Assembly.GetExecutingAssembly());

        return services;
    }
}
```

- [ ] **Step 8: Create global usings file for Application project**

Create `IdentityServer/src/IdentityServer.Application/GlobalUsings.cs`:

```csharp
global using System;
global using System.Collections.Generic;
global using System.Linq;
global using System.Threading;
global using System.Threading.Tasks;
global using MediatR;
global using Microsoft.AspNetCore.Identity;
global using Microsoft.EntityFrameworkCore;
global using Microsoft.Extensions.Logging;
global using Dourt.IdentityServer.Application.Common.Interfaces;
global using Dourt.IdentityServer.Application.Common.Models;
global using Dourt.IdentityServer.Domain.Entities;
```

- [ ] **Step 9: Verify build**

```bash
dotnet build --configuration Release
```

Expected: Build succeeds.

- [ ] **Step 9: Commit**

```bash
git add IdentityServer/src/IdentityServer.Application/
git commit -m "feat: add application common interfaces, models, and MediatR pipeline"
```

---

### Task 4: Application Layer — User Commands/Queries

**Files:**
- Create: `IdentityServer/src/IdentityServer.Application/Users/UserDto.cs`
- Create: `IdentityServer/src/IdentityServer.Application/Users/Queries/GetUsersQuery.cs`
- Create: `IdentityServer/src/IdentityServer.Application/Users/Queries/GetUserQuery.cs`
- Create: `IdentityServer/src/IdentityServer.Application/Users/Commands/CreateUserCommand.cs`
- Create: `IdentityServer/src/IdentityServer.Application/Users/Commands/UpdateUserCommand.cs`
- Create: `IdentityServer/src/IdentityServer.Application/Users/Commands/DeleteUserCommand.cs`
- Create: `IdentityServer/src/IdentityServer.Application/Users/Commands/LockUserCommand.cs`

- [ ] **Step 1: Create UserDto**

Create `IdentityServer/src/IdentityServer.Application/Users/UserDto.cs`:

```csharp
namespace Dourt.IdentityServer.Application.Users;

public class UserDto
{
    public string Id { get; set; } = string.Empty;
    public string? UserName { get; set; }
    public string? Email { get; set; }
    public string? FullName { get; set; }
    public string? AvatarUrl { get; set; }
    public bool IsActive { get; set; }
    public bool IsLocked => LockoutEnd.HasValue && LockoutEnd > DateTimeOffset.UtcNow;
    public DateTimeOffset? LockoutEnd { get; set; }
    public DateTimeOffset CreatedAt { get; set; }
    public DateTimeOffset? LastLoginAt { get; set; }
    public IList<string> Roles { get; set; } = [];
}
```

- [ ] **Step 2: Create GetUsersQuery**

Create `IdentityServer/src/IdentityServer.Application/Users/Queries/GetUsersQuery.cs`:

```csharp
using MediatR;
using Dourt.IdentityServer.Application.Common.Models;

namespace Dourt.IdentityServer.Application.Users.Queries;

public class GetUsersQuery : IRequest<PagedResult<UserDto>>
{
    public int Page { get; set; } = 1;
    public int PageSize { get; set; } = 10;
    public string? Search { get; set; }
    public bool? IsActive { get; set; }
}

public class GetUsersQueryHandler : IRequestHandler<GetUsersQuery, PagedResult<UserDto>>
{
    private readonly UserManager<ApplicationUser> _userManager;

    public GetUsersQueryHandler(UserManager<ApplicationUser> userManager)
    {
        _userManager = userManager;
    }

    public async Task<PagedResult<UserDto>> Handle(GetUsersQuery request, CancellationToken cancellationToken)
    {
        var query = _userManager.Users.AsQueryable();

        if (!string.IsNullOrWhiteSpace(request.Search))
            query = query.Where(u =>
                u.UserName!.Contains(request.Search) ||
                u.Email!.Contains(request.Search) ||
                (u.FullName != null && u.FullName.Contains(request.Search)));

        if (request.IsActive.HasValue)
            query = query.Where(u => u.IsActive == request.IsActive.Value);

        var totalCount = await query.CountAsync(cancellationToken);
        var users = await query
            .OrderByDescending(u => u.CreatedAt)
            .Skip((request.Page - 1) * request.PageSize)
            .Take(request.PageSize)
            .ToListAsync(cancellationToken);

        var items = users.Select(u => new UserDto
        {
            Id = u.Id,
            UserName = u.UserName,
            Email = u.Email,
            FullName = u.FullName,
            AvatarUrl = u.AvatarUrl,
            IsActive = u.IsActive,
            LockoutEnd = u.LockoutEnd,
            CreatedAt = u.CreatedAt,
            LastLoginAt = u.LastLoginAt,
            Roles = _userManager.GetRolesAsync(u).Result.ToList()
        }).ToList();

        return new PagedResult<UserDto>
        {
            Items = items,
            TotalCount = totalCount,
            Page = request.Page,
            PageSize = request.PageSize
        };
    }
}
```

- [ ] **Step 3: Create GetUserQuery**

Create `IdentityServer/src/IdentityServer.Application/Users/Queries/GetUserQuery.cs`:

```csharp
using MediatR;

namespace Dourt.IdentityServer.Application.Users.Queries;

public class GetUserQuery : IRequest<UserDto?>
{
    public string Id { get; set; } = string.Empty;
}

public class GetUserQueryHandler : IRequestHandler<GetUserQuery, UserDto?>
{
    private readonly UserManager<ApplicationUser> _userManager;

    public GetUserQueryHandler(UserManager<ApplicationUser> userManager)
    {
        _userManager = userManager;
    }

    public async Task<UserDto?> Handle(GetUserQuery request, CancellationToken cancellationToken)
    {
        var user = await _userManager.FindByIdAsync(request.Id);
        if (user == null) return null;

        return new UserDto
        {
            Id = user.Id,
            UserName = user.UserName,
            Email = user.Email,
            FullName = user.FullName,
            AvatarUrl = user.AvatarUrl,
            IsActive = user.IsActive,
            LockoutEnd = user.LockoutEnd,
            CreatedAt = user.CreatedAt,
            LastLoginAt = user.LastLoginAt,
            Roles = (await _userManager.GetRolesAsync(user)).ToList()
        };
    }
}
```

- [ ] **Step 4: Create CreateUserCommand**

Create `IdentityServer/src/IdentityServer.Application/Users/Commands/CreateUserCommand.cs`:

```csharp
using MediatR;
using Dourt.IdentityServer.Application.Common.Interfaces;

namespace Dourt.IdentityServer.Application.Users.Commands;

public class CreateUserCommand : IRequest<string>, IAuditable
{
    public string UserName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
    public string? FullName { get; set; }
    public IList<string> Roles { get; set; } = [];

    public string UserId => string.Empty;
    public string Action => "CreateUser";
    public string EntityType => "User";
    public string? EntityId => null;
    public string? OldValues => null;
    public string? NewValues => System.Text.Json.JsonSerializer.Serialize(this);
    public string? IpAddress => null;
}

public class CreateUserCommandHandler : IRequestHandler<CreateUserCommand, string>
{
    private readonly UserManager<ApplicationUser> _userManager;

    public CreateUserCommandHandler(UserManager<ApplicationUser> userManager)
    {
        _userManager = userManager;
    }

    public async Task<string> Handle(CreateUserCommand request, CancellationToken cancellationToken)
    {
        var user = new ApplicationUser
        {
            UserName = request.UserName,
            Email = request.Email,
            FullName = request.FullName,
            IsActive = true,
            CreatedAt = DateTimeOffset.UtcNow
        };

        var result = await _userManager.CreateAsync(user, request.Password);
        if (!result.Succeeded)
            throw new InvalidOperationException(
                $"Failed to create user: {string.Join(", ", result.Errors.Select(e => e.Description))}");

        if (request.Roles.Count > 0)
        {
            var roleResult = await _userManager.AddToRolesAsync(user, request.Roles);
            if (!roleResult.Succeeded)
                throw new InvalidOperationException(
                    $"Failed to assign roles: {string.Join(", ", roleResult.Errors.Select(e => e.Description))}");
        }

        return user.Id;
    }
}
```

- [ ] **Step 5: Create UpdateUserCommand**

Create `IdentityServer/src/IdentityServer.Application/Users/Commands/UpdateUserCommand.cs`:

```csharp
using MediatR;
using Dourt.IdentityServer.Application.Common.Interfaces;

namespace Dourt.IdentityServer.Application.Users.Commands;

public class UpdateUserCommand : IRequest, IAuditable
{
    public string Id { get; set; } = string.Empty;
    public string? Email { get; set; }
    public string? FullName { get; set; }
    public string? AvatarUrl { get; set; }
    public bool? IsActive { get; set; }
    public IList<string>? Roles { get; set; }

    public string UserId { get; set; } = string.Empty;
    public string Action => "UpdateUser";
    public string EntityType => "User";
    public string? EntityId => Id;
    public string? OldValues { get; set; }
    public string? NewValues => System.Text.Json.JsonSerializer.Serialize(this);
    public string? IpAddress { get; set; }
}

public class UpdateUserCommandHandler : IRequestHandler<UpdateUserCommand>
{
    private readonly UserManager<ApplicationUser> _userManager;

    public UpdateUserCommandHandler(UserManager<ApplicationUser> userManager)
    {
        _userManager = userManager;
    }

    public async Task Handle(UpdateUserCommand request, CancellationToken cancellationToken)
    {
        var user = await _userManager.FindByIdAsync(request.Id)
            ?? throw new KeyNotFoundException($"User {request.Id} not found");

        if (request.Email != null) user.Email = request.Email;
        if (request.FullName != null) user.FullName = request.FullName;
        if (request.AvatarUrl != null) user.AvatarUrl = request.AvatarUrl;
        if (request.IsActive.HasValue) user.IsActive = request.IsActive.Value;

        var result = await _userManager.UpdateAsync(user);
        if (!result.Succeeded)
            throw new InvalidOperationException(
                $"Failed to update user: {string.Join(", ", result.Errors.Select(e => e.Description))}");

        if (request.Roles != null)
        {
            var currentRoles = await _userManager.GetRolesAsync(user);
            await _userManager.RemoveFromRolesAsync(user, currentRoles);
            await _userManager.AddToRolesAsync(user, request.Roles);
        }
    }
}
```

- [ ] **Step 6: Create DeleteUserCommand**

Create `IdentityServer/src/IdentityServer.Application/Users/Commands/DeleteUserCommand.cs`:

```csharp
using MediatR;
using Dourt.IdentityServer.Application.Common.Interfaces;

namespace Dourt.IdentityServer.Application.Users.Commands;

public class DeleteUserCommand : IRequest, IAuditable
{
    public string Id { get; set; } = string.Empty;

    public string UserId { get; set; } = string.Empty;
    public string Action => "DeleteUser";
    public string EntityType => "User";
    public string? EntityId => Id;
    public string? OldValues { get; set; }
    public string? NewValues => null;
    public string? IpAddress { get; set; }
}

public class DeleteUserCommandHandler : IRequestHandler<DeleteUserCommand>
{
    private readonly UserManager<ApplicationUser> _userManager;

    public DeleteUserCommandHandler(UserManager<ApplicationUser> userManager)
    {
        _userManager = userManager;
    }

    public async Task Handle(DeleteUserCommand request, CancellationToken cancellationToken)
    {
        var user = await _userManager.FindByIdAsync(request.Id)
            ?? throw new KeyNotFoundException($"User {request.Id} not found");

        user.IsActive = false;
        var result = await _userManager.UpdateAsync(user);
        if (!result.Succeeded)
            throw new InvalidOperationException(
                $"Failed to deactivate user: {string.Join(", ", result.Errors.Select(e => e.Description))}");
    }
}
```

- [ ] **Step 7: Create LockUserCommand**

Create `IdentityServer/src/IdentityServer.Application/Users/Commands/LockUserCommand.cs`:

```csharp
using MediatR;
using Dourt.IdentityServer.Application.Common.Interfaces;

namespace Dourt.IdentityServer.Application.Users.Commands;

public class LockUserCommand : IRequest, IAuditable
{
    public string Id { get; set; } = string.Empty;
    public bool Lock { get; set; } = true;

    public string UserId { get; set; } = string.Empty;
    public string Action => Lock ? "LockUser" : "UnlockUser";
    public string EntityType => "User";
    public string? EntityId => Id;
    public string? OldValues { get; set; }
    public string? NewValues => null;
    public string? IpAddress { get; set; }
}

public class LockUserCommandHandler : IRequestHandler<LockUserCommand>
{
    private readonly UserManager<ApplicationUser> _userManager;

    public LockUserCommandHandler(UserManager<ApplicationUser> userManager)
    {
        _userManager = userManager;
    }

    public async Task Handle(LockUserCommand request, CancellationToken cancellationToken)
    {
        var user = await _userManager.FindByIdAsync(request.Id)
            ?? throw new KeyNotFoundException($"User {request.Id} not found");

        if (request.Lock)
        {
            await _userManager.SetLockoutEndDateAsync(user, DateTimeOffset.MaxValue);
        }
        else
        {
            await _userManager.SetLockoutEndDateAsync(user, null);
            await _userManager.ResetAccessFailedCountAsync(user);
        }
    }
}
```

- [ ] **Step 8: Verify build**

```bash
dotnet build --configuration Release
```

Expected: Build succeeds.

- [ ] **Step 9: Commit**

```bash
git add IdentityServer/src/IdentityServer.Application/Users/
git commit -m "feat: add user management CQRS commands and queries"
```

---

### Task 5: Application Layer — Role Commands/Queries

**Files:**
- Create: `IdentityServer/src/IdentityServer.Application/Roles/RoleDto.cs`
- Create: `IdentityServer/src/IdentityServer.Application/Roles/Queries/GetRolesQuery.cs`
- Create: `IdentityServer/src/IdentityServer.Application/Roles/Queries/GetRoleQuery.cs`
- Create: `IdentityServer/src/IdentityServer.Application/Roles/Commands/CreateRoleCommand.cs`
- Create: `IdentityServer/src/IdentityServer.Application/Roles/Commands/UpdateRoleCommand.cs`
- Create: `IdentityServer/src/IdentityServer.Application/Roles/Commands/DeleteRoleCommand.cs`

- [ ] **Step 1: Create RoleDto**

Create `IdentityServer/src/IdentityServer.Application/Roles/RoleDto.cs`:

```csharp
namespace Dourt.IdentityServer.Application.Roles;

public class RoleDto
{
    public string Id { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public int UserCount { get; set; }
}
```

- [ ] **Step 2: Create GetRolesQuery**

Create `IdentityServer/src/IdentityServer.Application/Roles/Queries/GetRolesQuery.cs`:

```csharp
using MediatR;

namespace Dourt.IdentityServer.Application.Roles.Queries;

public class GetRolesQuery : IRequest<List<RoleDto>>
{
}

public class GetRolesQueryHandler : IRequestHandler<GetRolesQuery, List<RoleDto>>
{
    private readonly RoleManager<ApplicationRole> _roleManager;

    public GetRolesQueryHandler(RoleManager<ApplicationRole> roleManager)
    {
        _roleManager = roleManager;
    }

    public async Task<List<RoleDto>> Handle(GetRolesQuery request, CancellationToken cancellationToken)
    {
        var roles = await _roleManager.Roles.ToListAsync(cancellationToken);
        return roles.Select(r => new RoleDto
        {
            Id = r.Id,
            Name = r.Name ?? string.Empty,
            UserCount = 0
        }).ToList();
    }
}
```

- [ ] **Step 3: Create GetRoleQuery**

Create `IdentityServer/src/IdentityServer.Application/Roles/Queries/GetRoleQuery.cs`:

```csharp
using MediatR;

namespace Dourt.IdentityServer.Application.Roles.Queries;

public class GetRoleQuery : IRequest<RoleDto?>
{
    public string Id { get; set; } = string.Empty;
}

public class GetRoleQueryHandler : IRequestHandler<GetRoleQuery, RoleDto?>
{
    private readonly RoleManager<ApplicationRole> _roleManager;

    public GetRoleQueryHandler(RoleManager<ApplicationRole> roleManager)
    {
        _roleManager = roleManager;
    }

    public async Task<RoleDto?> Handle(GetRoleQuery request, CancellationToken cancellationToken)
    {
        var role = await _roleManager.FindByIdAsync(request.Id);
        if (role == null) return null;

        return new RoleDto
        {
            Id = role.Id,
            Name = role.Name ?? string.Empty
        };
    }
}
```

- [ ] **Step 4: Create CreateRoleCommand**

Create `IdentityServer/src/IdentityServer.Application/Roles/Commands/CreateRoleCommand.cs`:

```csharp
using MediatR;
using Dourt.IdentityServer.Application.Common.Interfaces;

namespace Dourt.IdentityServer.Application.Roles.Commands;

public class CreateRoleCommand : IRequest<string>, IAuditable
{
    public string Name { get; set; } = string.Empty;

    public string UserId => string.Empty;
    public string Action => "CreateRole";
    public string EntityType => "Role";
    public string? EntityId => null;
    public string? OldValues => null;
    public string? NewValues => System.Text.Json.JsonSerializer.Serialize(this);
    public string? IpAddress => null;
}

public class CreateRoleCommandHandler : IRequestHandler<CreateRoleCommand, string>
{
    private readonly RoleManager<ApplicationRole> _roleManager;

    public CreateRoleCommandHandler(RoleManager<ApplicationRole> roleManager)
    {
        _roleManager = roleManager;
    }

    public async Task<string> Handle(CreateRoleCommand request, CancellationToken cancellationToken)
    {
        var role = new ApplicationRole { Name = request.Name };
        var result = await _roleManager.CreateAsync(role);
        if (!result.Succeeded)
            throw new InvalidOperationException(
                $"Failed to create role: {string.Join(", ", result.Errors.Select(e => e.Description))}");

        return role.Id;
    }
}
```

- [ ] **Step 5: Create UpdateRoleCommand**

Create `IdentityServer/src/IdentityServer.Application/Roles/Commands/UpdateRoleCommand.cs`:

```csharp
using MediatR;
using Dourt.IdentityServer.Application.Common.Interfaces;

namespace Dourt.IdentityServer.Application.Roles.Commands;

public class UpdateRoleCommand : IRequest, IAuditable
{
    public string Id { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;

    public string UserId { get; set; } = string.Empty;
    public string Action => "UpdateRole";
    public string EntityType => "Role";
    public string? EntityId => Id;
    public string? OldValues { get; set; }
    public string? NewValues => System.Text.Json.JsonSerializer.Serialize(this);
    public string? IpAddress { get; set; }
}

public class UpdateRoleCommandHandler : IRequestHandler<UpdateRoleCommand>
{
    private readonly RoleManager<ApplicationRole> _roleManager;

    public UpdateRoleCommandHandler(RoleManager<ApplicationRole> roleManager)
    {
        _roleManager = roleManager;
    }

    public async Task Handle(UpdateRoleCommand request, CancellationToken cancellationToken)
    {
        var role = await _roleManager.FindByIdAsync(request.Id)
            ?? throw new KeyNotFoundException($"Role {request.Id} not found");

        role.Name = request.Name;
        var result = await _roleManager.UpdateAsync(role);
        if (!result.Succeeded)
            throw new InvalidOperationException(
                $"Failed to update role: {string.Join(", ", result.Errors.Select(e => e.Description))}");
    }
}
```

- [ ] **Step 6: Create DeleteRoleCommand**

Create `IdentityServer/src/IdentityServer.Application/Roles/Commands/DeleteRoleCommand.cs`:

```csharp
using MediatR;
using Dourt.IdentityServer.Application.Common.Interfaces;

namespace Dourt.IdentityServer.Application.Roles.Commands;

public class DeleteRoleCommand : IRequest, IAuditable
{
    public string Id { get; set; } = string.Empty;

    public string UserId { get; set; } = string.Empty;
    public string Action => "DeleteRole";
    public string EntityType => "Role";
    public string? EntityId => Id;
    public string? OldValues { get; set; }
    public string? NewValues => null;
    public string? IpAddress { get; set; }
}

public class DeleteRoleCommandHandler : IRequestHandler<DeleteRoleCommand>
{
    private readonly RoleManager<ApplicationRole> _roleManager;

    public DeleteRoleCommandHandler(RoleManager<ApplicationRole> roleManager)
    {
        _roleManager = roleManager;
    }

    public async Task Handle(DeleteRoleCommand request, CancellationToken cancellationToken)
    {
        var role = await _roleManager.FindByIdAsync(request.Id)
            ?? throw new KeyNotFoundException($"Role {request.Id} not found");

        var result = await _roleManager.DeleteAsync(role);
        if (!result.Succeeded)
            throw new InvalidOperationException(
                $"Failed to delete role: {string.Join(", ", result.Errors.Select(e => e.Description))}");
    }
}
```

- [ ] **Step 7: Verify build**

```bash
dotnet build --configuration Release
```

Expected: Build succeeds.

- [ ] **Step 8: Commit**

```bash
git add IdentityServer/src/IdentityServer.Application/Roles/
git commit -m "feat: add role management CQRS commands and queries"
```

---

### Task 6: Application Layer — Audit Log Queries

**Files:**
- Create: `IdentityServer/src/IdentityServer.Application/AuditLogs/AuditLogDto.cs`
- Create: `IdentityServer/src/IdentityServer.Application/AuditLogs/Queries/GetAuditLogsQuery.cs`
- Create: `IdentityServer/src/IdentityServer.Application/AuditLogs/Queries/GetAuditLogsByEntityQuery.cs`

- [ ] **Step 1: Create AuditLogDto**

Create `IdentityServer/src/IdentityServer.Application/AuditLogs/AuditLogDto.cs`:

```csharp
namespace Dourt.IdentityServer.Application.AuditLogs;

public class AuditLogDto
{
    public Guid Id { get; set; }
    public string? UserId { get; set; }
    public string? UserName { get; set; }
    public string Action { get; set; } = string.Empty;
    public string EntityType { get; set; } = string.Empty;
    public string? EntityId { get; set; }
    public string? OldValues { get; set; }
    public string? NewValues { get; set; }
    public DateTimeOffset Timestamp { get; set; }
    public string? IpAddress { get; set; }
}
```

- [ ] **Step 2: Create GetAuditLogsQuery**

Create `IdentityServer/src/IdentityServer.Application/AuditLogs/Queries/GetAuditLogsQuery.cs`:

```csharp
using MediatR;
using Microsoft.EntityFrameworkCore;
using Dourt.IdentityServer.Application.Common.Interfaces;
using Dourt.IdentityServer.Application.Common.Models;

namespace Dourt.IdentityServer.Application.AuditLogs.Queries;

public class GetAuditLogsQuery : IRequest<PagedResult<AuditLogDto>>
{
    public int Page { get; set; } = 1;
    public int PageSize { get; set; } = 20;
    public string? Action { get; set; }
    public string? EntityType { get; set; }
}

public class GetAuditLogsQueryHandler : IRequestHandler<GetAuditLogsQuery, PagedResult<AuditLogDto>>
{
    private readonly IApplicationDbContext _context;

    public GetAuditLogsQueryHandler(IApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<PagedResult<AuditLogDto>> Handle(GetAuditLogsQuery request, CancellationToken cancellationToken)
    {
        var query = _context.AuditLogs.AsQueryable();

        if (!string.IsNullOrWhiteSpace(request.Action))
            query = query.Where(a => a.Action == request.Action);
        if (!string.IsNullOrWhiteSpace(request.EntityType))
            query = query.Where(a => a.EntityType == request.EntityType);

        var totalCount = await query.CountAsync(cancellationToken);
        var items = await query
            .OrderByDescending(a => a.Timestamp)
            .Skip((request.Page - 1) * request.PageSize)
            .Take(request.PageSize)
            .Select(a => new AuditLogDto
            {
                Id = a.Id,
                UserId = a.UserId,
                Action = a.Action,
                EntityType = a.EntityType,
                EntityId = a.EntityId,
                OldValues = a.OldValues,
                NewValues = a.NewValues,
                Timestamp = a.Timestamp,
                IpAddress = a.IpAddress
            })
            .ToListAsync(cancellationToken);

        return new PagedResult<AuditLogDto>
        {
            Items = items,
            TotalCount = totalCount,
            Page = request.Page,
            PageSize = request.PageSize
        };
    }
}
```

- [ ] **Step 3: Create GetAuditLogsByEntityQuery**

Create `IdentityServer/src/IdentityServer.Application/AuditLogs/Queries/GetAuditLogsByEntityQuery.cs`:

```csharp
using MediatR;
using Microsoft.EntityFrameworkCore;
using Dourt.IdentityServer.Application.Common.Interfaces;

namespace Dourt.IdentityServer.Application.AuditLogs.Queries;

public class GetAuditLogsByEntityQuery : IRequest<List<AuditLogDto>>
{
    public string EntityType { get; set; } = string.Empty;
    public string EntityId { get; set; } = string.Empty;
}

public class GetAuditLogsByEntityQueryHandler : IRequestHandler<GetAuditLogsByEntityQuery, List<AuditLogDto>>
{
    private readonly IApplicationDbContext _context;

    public GetAuditLogsByEntityQueryHandler(IApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<List<AuditLogDto>> Handle(GetAuditLogsByEntityQuery request, CancellationToken cancellationToken)
    {
        return await _context.AuditLogs
            .Where(a => a.EntityType == request.EntityType && a.EntityId == request.EntityId)
            .OrderByDescending(a => a.Timestamp)
            .Select(a => new AuditLogDto
            {
                Id = a.Id,
                UserId = a.UserId,
                Action = a.Action,
                EntityType = a.EntityType,
                EntityId = a.EntityId,
                OldValues = a.OldValues,
                NewValues = a.NewValues,
                Timestamp = a.Timestamp,
                IpAddress = a.IpAddress
            })
            .ToListAsync();
    }
}
```

- [ ] **Step 4: Verify build**

```bash
dotnet build --configuration Release
```

Expected: Build succeeds.

- [ ] **Step 5: Commit**

```bash
git add IdentityServer/src/IdentityServer.Application/AuditLogs/
git commit -m "feat: add audit log queries"
```

---

### Task 7: Infrastructure Layer — DbContext & Config

**Files:**
- Create: `IdentityServer/src/IdentityServer.Infrastructure/Data/AppDbContext.cs`
- Create: `IdentityServer/src/IdentityServer.Infrastructure/Data/Configurations/AuditLogConfiguration.cs`
- Create: `IdentityServer/src/IdentityServer.Infrastructure/Data/AppDbContextSeed.cs`
- Create: `IdentityServer/src/IdentityServer.Infrastructure/Identity/Services/AuditLogService.cs`
- Create: `IdentityServer/src/IdentityServer.Infrastructure/DependencyInjection.cs`

- [ ] **Step 1: Create AuditLog entity in Domain**

Create `IdentityServer/src/IdentityServer.Domain/Entities/AuditLog.cs`:

```csharp
namespace Dourt.IdentityServer.Domain.Entities;

public class AuditLog
{
    public Guid Id { get; set; }
    public string? UserId { get; set; }
    public string Action { get; set; } = string.Empty;
    public string EntityType { get; set; } = string.Empty;
    public string? EntityId { get; set; }
    public string? OldValues { get; set; }
    public string? NewValues { get; set; }
    public DateTimeOffset Timestamp { get; set; } = DateTimeOffset.UtcNow;
    public string? IpAddress { get; set; }
}
```

- [ ] **Step 2: Create AppDbContext**

Create `IdentityServer/src/IdentityServer.Infrastructure/Data/AppDbContext.cs`:

```csharp
using System.Reflection;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using Dourt.IdentityServer.Domain.Entities;
using Dourt.IdentityServer.Application.Common.Interfaces;

namespace Dourt.IdentityServer.Infrastructure.Data;

public class AppDbContext : IdentityDbContext<ApplicationUser, ApplicationRole, string>, IApplicationDbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
    {
    }

    public DbSet<AuditLog> AuditLogs => Set<AuditLog>();

    protected override void OnModelCreating(ModelBuilder builder)
    {
        base.OnModelCreating(builder);
        builder.ApplyConfigurationsFromAssembly(Assembly.GetExecutingAssembly());
    }
}
```

- [ ] **Step 3: Create AuditLog entity type configuration**

Create `IdentityServer/src/IdentityServer.Infrastructure/Data/Configurations/AuditLogConfiguration.cs`:

```csharp
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Dourt.IdentityServer.Domain.Entities;

namespace Dourt.IdentityServer.Infrastructure.Data.Configurations;

public class AuditLogConfiguration : IEntityTypeConfiguration<AuditLog>
{
    public void Configure(EntityTypeBuilder<AuditLog> builder)
    {
        builder.ToTable("AuditLogs");
        builder.HasKey(e => e.Id);
        builder.Property(e => e.Action).HasMaxLength(128).IsRequired();
        builder.Property(e => e.EntityType).HasMaxLength(128).IsRequired();
        builder.Property(e => e.EntityId).HasMaxLength(128);
        builder.HasIndex(e => new { e.EntityType, e.EntityId });
        builder.HasIndex(e => e.Timestamp);
    }
}
```

- [ ] **Step 4: Create AuditLogService**

Create `IdentityServer/src/IdentityServer.Infrastructure/Identity/Services/AuditLogService.cs`:

```csharp
using Dourt.IdentityServer.Application.Common.Interfaces;
using Dourt.IdentityServer.Domain.Entities;
using Dourt.IdentityServer.Infrastructure.Data;

namespace Dourt.IdentityServer.Infrastructure.Identity.Services;

public class AuditLogService : IAuditLogService
{
    private readonly AppDbContext _context;

    public AuditLogService(AppDbContext context)
    {
        _context = context;
    }

    public async Task LogAsync(
        string userId,
        string action,
        string entityType,
        string? entityId,
        string? oldValues,
        string? newValues,
        string? ipAddress,
        CancellationToken cancellationToken = default)
    {
        var log = new AuditLog
        {
            Id = Guid.NewGuid(),
            UserId = userId,
            Action = action,
            EntityType = entityType,
            EntityId = entityId,
            OldValues = oldValues,
            NewValues = newValues,
            IpAddress = ipAddress,
            Timestamp = DateTimeOffset.UtcNow
        };

        _context.AuditLogs.Add(log);
        await _context.SaveChangesAsync(cancellationToken);
    }
}
```

- [ ] **Step 5: Create AppDbContextSeed**

Create `IdentityServer/src/IdentityServer.Infrastructure/Data/AppDbContextSeed.cs`:

```csharp
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Logging;
using Dourt.IdentityServer.Domain.Entities;

namespace Dourt.IdentityServer.Infrastructure.Data;

public class AppDbContextSeed
{
    public static async Task SeedAsync(
        UserManager<ApplicationUser> userManager,
        RoleManager<ApplicationRole> roleManager,
        ILogger<AppDbContextSeed> logger)
    {
        var roles = new[] { "Admin", "Manager", "User" };
        foreach (var roleName in roles)
        {
            if (!await roleManager.RoleExistsAsync(roleName))
            {
                await roleManager.CreateAsync(new ApplicationRole { Name = roleName });
                logger.LogInformation("Created role: {RoleName}", roleName);
            }
        }

        var adminEmail = "admin@dourt.com";
        if (await userManager.FindByEmailAsync(adminEmail) == null)
        {
            var adminUser = new ApplicationUser
            {
                UserName = adminEmail,
                Email = adminEmail,
                FullName = "System Admin",
                IsActive = true,
                CreatedAt = DateTimeOffset.UtcNow,
                EmailConfirmed = true
            };

            var result = await userManager.CreateAsync(adminUser, "v*7Un8b4rcN@<-RN");
            if (result.Succeeded)
            {
                await userManager.AddToRoleAsync(adminUser, "Admin");
                logger.LogInformation("Created admin user: {Email}", adminEmail);
            }
        }
    }
}
```

- [ ] **Step 6: Create Infrastructure DI registration**

Create `IdentityServer/src/IdentityServer.Infrastructure/DependencyInjection.cs`:

```csharp
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Dourt.IdentityServer.Application.Common.Interfaces;
using Dourt.IdentityServer.Domain.Entities;
using Dourt.IdentityServer.Infrastructure.Data;
using Dourt.IdentityServer.Infrastructure.Identity.Services;

namespace Dourt.IdentityServer.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddInfrastructure(this IServiceCollection services, IConfiguration configuration)
    {
        var connectionString = configuration.GetConnectionString("DefaultConnection");

        services.AddDbContext<AppDbContext>(options =>
        {
            options.UseSqlServer(connectionString);
            options.UseOpenIddict();
        });

        services.AddIdentity<ApplicationUser, ApplicationRole>(options =>
        {
            options.Lockout.MaxFailedAccessAttempts = 5;
            options.Lockout.DefaultLockoutTimeSpan = TimeSpan.FromMinutes(15);
            options.Password.RequireDigit = true;
            options.Password.RequiredLength = 8;
            options.Password.RequireNonAlphanumeric = true;
        })
        .AddEntityFrameworkStores<AppDbContext>()
        .AddDefaultTokenProviders();

        services.AddScoped<IApplicationDbContext>(sp =>
            sp.GetRequiredService<AppDbContext>());

        services.AddScoped<IAuditLogService, AuditLogService>();

        return services;
    }
}
```

- [ ] **Step 7: Verify build**

```bash
dotnet build --configuration Release
```

Expected: Build succeeds.

- [ ] **Step 8: Commit**

```bash
git add IdentityServer/src/IdentityServer.Infrastructure/
git commit -m "feat: add infrastructure layer with DbContext, Identity, OpenIddict, and audit logging"
```

---

### Task 8: Web Layer — OpenIddict Config & Program.cs

**Files:**
- Create: `IdentityServer/src/IdentityServer.Web/Program.cs`
- Create: `IdentityServer/src/IdentityServer.Web/appsettings.json`
- Create: `IdentityServer/src/IdentityServer.Web/appsettings.Development.json`

- [ ] **Step 1: Create appsettings.json**

Create `IdentityServer/src/IdentityServer.Web/appsettings.json`:

```json
{
  "Logging": {
    "LogLevel": {
      "Default": "Information",
      "Microsoft.AspNetCore": "Warning"
    }
  },
  "AllowedHosts": "*",
  "ConnectionStrings": {
    "DefaultConnection": "Server=localhost,1433;Database=DourtIdentity;User Id=sa;Password=Trung@123;Encrypt=False;TrustServerCertificate=True"
  }
}
```

- [ ] **Step 2: Create appsettings.Development.json**

Create `IdentityServer/src/IdentityServer.Web/appsettings.Development.json`:

```json
{
  "Logging": {
    "LogLevel": {
      "Default": "Information",
      "Microsoft.AspNetCore": "Information",
      "Microsoft.EntityFrameworkCore.Database.Command": "Information"
    }
  }
}
```

- [ ] **Step 3: Create Program.cs**

Create `IdentityServer/src/IdentityServer.Web/Program.cs`:

```csharp
using Dourt.IdentityServer.Application;
using Dourt.IdentityServer.Infrastructure;
using Dourt.IdentityServer.Infrastructure.Data;
using Microsoft.AspNetCore.Identity;
using OpenIddict.Validation.AspNetCore;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddApplication();
builder.Services.AddInfrastructure(builder.Configuration);

builder.Services.AddOpenIddict()
    .AddCore(options =>
    {
        options.UseEntityFrameworkCore()
               .UseDbContext<AppDbContext>();
    })
    .AddServer(options =>
    {
        options.SetTokenEndpointUris("connect/token")
               .SetAuthorizationEndpointUris("connect/authorize")
               .SetEndSessionEndpointUris("connect/logout")
               .SetUserInfoEndpointUris("connect/userinfo");

        options.AllowAuthorizationCodeFlow()
               .AllowClientCredentialsFlow()
               .AllowPasswordFlow()
               .AllowRefreshTokenFlow();

        options.RegisterScopes(
            OpenIddict.Abstractions.OpenIddictConstants.Scopes.OpenId,
            OpenIddict.Abstractions.OpenIddictConstants.Scopes.Profile,
            OpenIddict.Abstractions.OpenIddictConstants.Scopes.Email,
            OpenIddict.Abstractions.OpenIddictConstants.Scopes.Roles,
            "admin-api",
            "offline_access");

        options.AddDevelopmentEncryptionCertificate()
               .AddDevelopmentSigningCertificate();

        options.UseAspNetCore()
               .EnableTokenEndpointPassthrough()
               .EnableAuthorizationEndpointPassthrough()
               .EnableEndSessionEndpointPassthrough()
               .EnableUserInfoEndpointPassthrough();

        options.DisableAccessTokenEncryption();
    })
    .AddValidation(options =>
    {
        options.UseLocalServer();
        options.UseAspNetCore();
    });

builder.Services.AddAuthentication(OpenIddictValidationAspNetCoreDefaults.AuthenticationScheme);
builder.Services.AddAuthorization();

builder.Services.AddControllers();
builder.Services.AddOpenApi();

builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
    {
        policy.AllowAnyOrigin().AllowAnyMethod().AllowAnyHeader();
    });
});

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseCors();
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();

using (var scope = app.Services.CreateScope())
{
    var services = scope.ServiceProvider;
    try
    {
        var context = services.GetRequiredService<AppDbContext>();
        await context.Database.MigrateAsync();

        var userManager = services.GetRequiredService<UserManager<ApplicationUser>>();
        var roleManager = services.GetRequiredService<RoleManager<ApplicationRole>>();
        var logger = services.GetRequiredService<ILogger<AppDbContextSeed>>();
        await AppDbContextSeed.SeedAsync(userManager, roleManager, logger);
    }
    catch (Exception ex)
    {
        var logger = services.GetRequiredService<ILogger<Program>>();
        logger.LogError(ex, "An error occurred during migration or seeding");
    }
}

app.Run();
```

- [ ] **Step 4: Add OpenIddict application seed**

Create `IdentityServer/src/IdentityServer.Infrastructure/Data/OpenIddictSeed.cs`:

```csharp
using Microsoft.Extensions.Logging;
using OpenIddict.Abstractions;

namespace Dourt.IdentityServer.Infrastructure.Data;

public class OpenIddictSeed
{
    public static async Task SeedAsync(
        IOpenIddictApplicationManager appManager,
        IOpenIddictScopeManager scopeManager,
        ILogger<OpenIddictSeed> logger)
    {
        // Register admin-api scope
        if (await scopeManager.FindByNameAsync("admin-api") == null)
        {
            await scopeManager.CreateAsync(new OpenIddictScopeDescriptor
            {
                Name = "admin-api",
                DisplayName = "Admin API",
                Resources = { "admin-api" }
            });
            logger.LogInformation("Created scope: admin-api");
        }

        // Register Angular admin SPA client
        var angularClientId = "dourt-admin";
        if (await appManager.FindByClientIdAsync(angularClientId) == null)
        {
            await appManager.CreateAsync(new OpenIddictApplicationDescriptor
            {
                ClientId = angularClientId,
                DisplayName = "Dourt Admin SPA",
                RedirectUris = { new Uri("http://localhost:4200/callback") },
                PostLogoutRedirectUris = { new Uri("http://localhost:4200") },
                Type = OpenIddictConstants.ClientTypes.Public,
                Permissions =
                {
                    OpenIddictConstants.Permissions.Endpoints.Token,
                    OpenIddictConstants.Permissions.Endpoints.Authorization,
                    OpenIddictConstants.Permissions.Endpoints.EndSession,
                    OpenIddictConstants.Permissions.Endpoints.UserInfo,
                    OpenIddictConstants.Permissions.GrantTypes.AuthorizationCode,
                    OpenIddictConstants.Permissions.GrantTypes.Password,
                    OpenIddictConstants.Permissions.GrantTypes.RefreshToken,
                    OpenIddictConstants.Permissions.Scopes.Email,
                    OpenIddictConstants.Permissions.Scopes.Profile,
                    OpenIddictConstants.Permissions.Scopes.Roles,
                    OpenIddictConstants.Prefixes.Permission.Scope + "admin-api"
                }
            });
            logger.LogInformation("Created client: {ClientId}", angularClientId);
        }
    }
}
```

- [ ] **Step 5: Update Program.cs to include OpenIddictSeed**

Update Program.cs — replace the scope block with OpenIddict seed call:

```csharp
using (var scope = app.Services.CreateScope())
{
    var services = scope.ServiceProvider;
    try
    {
        var context = services.GetRequiredService<AppDbContext>();
        await context.Database.MigrateAsync();

        var userManager = services.GetRequiredService<UserManager<ApplicationUser>>();
        var roleManager = services.GetRequiredService<RoleManager<ApplicationRole>>();
        var logger = services.GetRequiredService<ILogger<AppDbContextSeed>>();
        await AppDbContextSeed.SeedAsync(userManager, roleManager, logger);

        var appManager = services.GetRequiredService<IOpenIddictApplicationManager>();
        var scopeManager = services.GetRequiredService<IOpenIddictScopeManager>();
        var oidcLogger = services.GetRequiredService<ILogger<OpenIddictSeed>>();
        await OpenIddictSeed.SeedAsync(appManager, scopeManager, oidcLogger);
    }
    catch (Exception ex)
    {
        var logger = services.GetRequiredService<ILogger<Program>>();
        logger.LogError(ex, "An error occurred during migration or seeding");
    }
}
```

- [ ] **Step 6: Verify build**

```bash
dotnet build --configuration Release
```

Expected: Build succeeds.

- [ ] **Step 7: Commit**

```bash
git add IdentityServer/src/IdentityServer.Web/
git commit -m "feat: add Web layer with OpenIddict and Identity configuration"
```

---

### Task 9: Web Layer — Controllers

**Files:**
- Create: `IdentityServer/src/IdentityServer.Web/Controllers/AuthController.cs`
- Create: `IdentityServer/src/IdentityServer.Web/Controllers/UsersController.cs`
- Create: `IdentityServer/src/IdentityServer.Web/Controllers/RolesController.cs`
- Create: `IdentityServer/src/IdentityServer.Web/Controllers/AuditLogsController.cs`

- [ ] **Step 1: Create AuthController**

Create `IdentityServer/src/IdentityServer.Web/Controllers/AuthController.cs`:

```csharp
using System.Security.Claims;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Dourt.IdentityServer.Domain.Entities;
using OpenIddict.Abstractions;
using OpenIddict.Server.AspNetCore;

namespace Dourt.IdentityServer.Web.Controllers;

[ApiController]
[Route("api/auth")]
public class AuthController : ControllerBase
{
    private readonly UserManager<ApplicationUser> _userManager;
    private readonly SignInManager<ApplicationUser> _signInManager;

    public AuthController(
        UserManager<ApplicationUser> userManager,
        SignInManager<ApplicationUser> signInManager)
    {
        _userManager = userManager;
        _signInManager = signInManager;
    }

    [HttpPost("register")]
    [AllowAnonymous]
    public async Task<IActionResult> Register([FromBody] RegisterRequest request)
    {
        var user = new ApplicationUser
        {
            UserName = request.Email,
            Email = request.Email,
            FullName = request.FullName,
            IsActive = true,
            CreatedAt = DateTimeOffset.UtcNow
        };

        var result = await _userManager.CreateAsync(user, request.Password);
        if (!result.Succeeded)
            return BadRequest(result.Errors.Select(e => e.Description));

        await _userManager.AddToRoleAsync(user, "User");
        return Ok(new { userId = user.Id });
    }

    [HttpPost("forgot-password")]
    [AllowAnonymous]
    public async Task<IActionResult> ForgotPassword([FromBody] ForgotPasswordRequest request)
    {
        var user = await _userManager.FindByEmailAsync(request.Email);
        if (user == null)
            return Ok(); // Don't reveal user existence

        var token = await _userManager.GeneratePasswordResetTokenAsync(user);
        // In production, send email with token
        return Ok(new { message = "Password reset link sent" });
    }

    [HttpPost("reset-password")]
    [AllowAnonymous]
    public async Task<IActionResult> ResetPassword([FromBody] ResetPasswordRequest request)
    {
        var user = await _userManager.FindByEmailAsync(request.Email);
        if (user == null)
            return BadRequest("Invalid request");

        var result = await _userManager.ResetPasswordAsync(user, request.Token, request.Password);
        if (!result.Succeeded)
            return BadRequest(result.Errors.Select(e => e.Description));

        return Ok(new { message = "Password reset successfully" });
    }

    [HttpGet("userinfo")]
    [Authorize]
    public async Task<IActionResult> UserInfo()
    {
        var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (userId == null)
            return Unauthorized();

        var user = await _userManager.FindByIdAsync(userId);
        if (user == null)
            return NotFound();

        var roles = await _userManager.GetRolesAsync(user);
        return Ok(new
        {
            user.Id,
            user.UserName,
            user.Email,
            user.FullName,
            user.IsActive,
            Roles = roles
        });
    }
}

public record RegisterRequest(string Email, string Password, string? FullName);
public record ForgotPasswordRequest(string Email);
public record ResetPasswordRequest(string Email, string Token, string Password);
```

- [ ] **Step 2: Create UsersController**

Create `IdentityServer/src/IdentityServer.Web/Controllers/UsersController.cs`:

```csharp
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Dourt.IdentityServer.Application.Users.Commands;
using Dourt.IdentityServer.Application.Users.Queries;

namespace Dourt.IdentityServer.Web.Controllers;

[ApiController]
[Route("api/users")]
[Authorize]
public class UsersController : ControllerBase
{
    private readonly IMediator _mediator;

    public UsersController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpGet]
    public async Task<IActionResult> GetUsers([FromQuery] GetUsersQuery query)
    {
        var result = await _mediator.Send(query);
        return Ok(result);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetUser(string id)
    {
        var result = await _mediator.Send(new GetUserQuery { Id = id });
        if (result == null) return NotFound();
        return Ok(result);
    }

    [HttpPost]
    public async Task<IActionResult> CreateUser([FromBody] CreateUserCommand command)
    {
        var userId = await _mediator.Send(command);
        return CreatedAtAction(nameof(GetUser), new { id = userId }, new { id = userId });
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateUser(string id, [FromBody] UpdateUserCommand command)
    {
        command.Id = id;
        command.UserId = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value ?? string.Empty;
        command.IpAddress = HttpContext.Connection.RemoteIpAddress?.ToString();
        await _mediator.Send(command);
        return NoContent();
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteUser(string id)
    {
        await _mediator.Send(new DeleteUserCommand
        {
            Id = id,
            UserId = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value ?? string.Empty,
            IpAddress = HttpContext.Connection.RemoteIpAddress?.ToString()
        });
        return NoContent();
    }

    [HttpPost("{id}/lock")]
    public async Task<IActionResult> LockUser(string id, [FromBody] LockUserRequest request)
    {
        await _mediator.Send(new LockUserCommand
        {
            Id = id,
            Lock = request.Lock,
            UserId = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value ?? string.Empty,
            IpAddress = HttpContext.Connection.RemoteIpAddress?.ToString()
        });
        return NoContent();
    }
}

public record LockUserRequest(bool Lock);
```

- [ ] **Step 3: Create RolesController**

Create `IdentityServer/src/IdentityServer.Web/Controllers/RolesController.cs`:

```csharp
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Dourt.IdentityServer.Application.Roles.Commands;
using Dourt.IdentityServer.Application.Roles.Queries;

namespace Dourt.IdentityServer.Web.Controllers;

[ApiController]
[Route("api/roles")]
[Authorize]
public class RolesController : ControllerBase
{
    private readonly IMediator _mediator;

    public RolesController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpGet]
    public async Task<IActionResult> GetRoles()
    {
        var result = await _mediator.Send(new GetRolesQuery());
        return Ok(result);
    }

    [HttpPost]
    public async Task<IActionResult> CreateRole([FromBody] CreateRoleCommand command)
    {
        var id = await _mediator.Send(command);
        return CreatedAtAction(nameof(GetRoles), new { id });
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateRole(string id, [FromBody] UpdateRoleCommand command)
    {
        command.Id = id;
        command.UserId = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value ?? string.Empty;
        command.IpAddress = HttpContext.Connection.RemoteIpAddress?.ToString();
        await _mediator.Send(command);
        return NoContent();
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteRole(string id)
    {
        await _mediator.Send(new DeleteRoleCommand
        {
            Id = id,
            UserId = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value ?? string.Empty,
            IpAddress = HttpContext.Connection.RemoteIpAddress?.ToString()
        });
        return NoContent();
    }
}
```

- [ ] **Step 4: Create AuditLogsController**

Create `IdentityServer/src/IdentityServer.Web/Controllers/AuditLogsController.cs`:

```csharp
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Dourt.IdentityServer.Application.AuditLogs.Queries;

namespace Dourt.IdentityServer.Web.Controllers;

[ApiController]
[Route("api/audit-logs")]
[Authorize]
public class AuditLogsController : ControllerBase
{
    private readonly IMediator _mediator;

    public AuditLogsController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpGet]
    public async Task<IActionResult> GetAuditLogs([FromQuery] GetAuditLogsQuery query)
    {
        var result = await _mediator.Send(query);
        return Ok(result);
    }

    [HttpGet("{entityType}/{entityId}")]
    public async Task<IActionResult> GetAuditLogsByEntity(string entityType, string entityId)
    {
        var result = await _mediator.Send(new GetAuditLogsByEntityQuery
        {
            EntityType = entityType,
            EntityId = entityId
        });
        return Ok(result);
    }
}
```

- [ ] **Step 5: Verify build**

```bash
dotnet build --configuration Release
```

Expected: Build succeeds.

- [ ] **Step 6: Commit**

```bash
git add IdentityServer/src/IdentityServer.Web/Controllers/
git commit -m "feat: add API controllers for auth, users, roles, and audit logs"
```

---

### Task 10: Angular Admin SPA — Scaffolding & Auth

**Files:**
- Create: `IdentityServer/src/IdentityServer.Admin/package.json`
- Create: `IdentityServer/src/IdentityServer.Admin/angular.json`
- Create: `IdentityServer/src/IdentityServer.Admin/tsconfig.json`
- Create: `IdentityServer/src/IdentityServer.Admin/tsconfig.app.json`
- Create: `IdentityServer/src/IdentityServer.Admin/src/index.html`
- Create: `IdentityServer/src/IdentityServer.Admin/src/main.ts`
- Create: `IdentityServer/src/IdentityServer.Admin/src/styles.scss`
- Create: `IdentityServer/src/IdentityServer.Admin/src/app/app.config.ts`
- Create: `IdentityServer/src/IdentityServer.Admin/src/app/app.routes.ts`
- Create: `IdentityServer/src/IdentityServer.Admin/src/app/app.ts`
- Create: `IdentityServer/src/IdentityServer.Admin/src/app/app.scss`
- Create: `IdentityServer/src/IdentityServer.Admin/src/app/auth/auth.service.ts`
- Create: `IdentityServer/src/IdentityServer.Admin/src/app/auth/auth.guard.ts`
- Create: `IdentityServer/src/IdentityServer.Admin/src/app/auth/auth.interceptor.ts`
- Create: `IdentityServer/src/IdentityServer.Admin/src/app/core/api.service.ts`
- Create: `IdentityServer/src/IdentityServer.Admin/src/app/core/models.ts`

- [ ] **Step 1: Create package.json**

Create `IdentityServer/src/IdentityServer.Admin/package.json`:

```json
{
  "name": "dourt-identity-admin",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "ng": "ng",
    "start": "ng serve",
    "build": "ng build",
    "test": "ng test"
  },
  "dependencies": {
    "@angular/animations": "^22.0.0",
    "@angular/common": "^22.0.0",
    "@angular/compiler": "^22.0.0",
    "@angular/core": "^22.0.0",
    "@angular/forms": "^22.0.0",
    "@angular/platform-browser": "^22.0.0",
    "@angular/platform-browser-dynamic": "^22.0.0",
    "@angular/router": "^22.0.0",
    "oidc-client-ts": "^3.2.0",
    "rxjs": "~7.8.0",
    "tslib": "^2.8.0"
  },
  "devDependencies": {
    "@angular-devkit/build-angular": "^22.0.0",
    "@angular/cli": "^22.0.0",
    "@angular/compiler-cli": "^22.0.0",
    "typescript": "~5.8.0"
  }
}
```

- [ ] **Step 2: Create angular.json**

Create `IdentityServer/src/IdentityServer.Admin/angular.json`:

```json
{
  "$schema": "./node_modules/@angular/cli/lib/config/schema.json",
  "version": 1,
  "newProjectRoot": "projects",
  "projects": {
    "IdentityServer.Admin": {
      "projectType": "application",
      "root": "",
      "sourceRoot": "src",
      "prefix": "app",
      "architect": {
        "build": {
          "builder": "@angular-devkit/build-angular:application",
          "options": {
            "outputPath": "dist",
            "index": "src/index.html",
            "browser": "src/main.ts",
            "polyfills": ["zone.js"],
            "tsConfig": "tsconfig.app.json",
            "assets": [],
            "styles": ["src/styles.scss"],
            "scripts": []
          },
          "configurations": {
            "production": {
              "budgets": [
                { "type": "initial", "maximumWarning": "500kb" }
              ],
              "outputHashing": "all"
            },
            "development": {
              "optimization": false,
              "sourceMap": true
            }
          },
          "defaultConfiguration": "production"
        },
        "serve": {
          "builder": "@angular-devkit/build-angular:dev-server",
          "configurations": {
            "production": { "buildTarget": "IdentityServer.Admin:build:production" },
            "development": { "buildTarget": "IdentityServer.Admin:build:development" }
          },
          "defaultConfiguration": "development"
        }
      }
    }
  }
}
```

- [ ] **Step 3: Create tsconfig.json**

Create `IdentityServer/src/IdentityServer.Admin/tsconfig.json`:

```json
{
  "compileOnSave": false,
  "compilerOptions": {
    "baseUrl": "./",
    "outDir": "./dist/out-tsc",
    "forceConsistentCasingInFileNames": true,
    "strict": true,
    "noImplicitOverride": true,
    "noPropertyAccessFromIndexSignature": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true,
    "sourceMap": true,
    "declaration": false,
    "downlevelIteration": true,
    "experimentalDecorators": true,
    "moduleResolution": "node",
    "importHelpers": true,
    "target": "ES2022",
    "module": "ES2022",
    "lib": ["ES2022", "dom"]
  },
  "angularCompilerOptions": {
    "enableI18nLegacyMessageIdFormat": false,
    "strictInjectionParameters": true,
    "strictInputAccessModifiers": true,
    "strictTemplates": true
  }
}
```

- [ ] **Step 4: Create tsconfig.app.json**

Create `IdentityServer/src/IdentityServer.Admin/tsconfig.app.json`:

```json
{
  "extends": "./tsconfig.json",
  "compilerOptions": {
    "outDir": "./out-tsc/app",
    "types": []
  },
  "files": ["src/main.ts"],
  "include": ["src/**/*.ts"]
}
```

- [ ] **Step 5: Create index.html**

Create `IdentityServer/src/IdentityServer.Admin/src/index.html`:

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Dourt Identity Admin</title>
  <base href="/">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="icon" type="image/x-icon" href="favicon.ico">
</head>
<body>
  <app-root></app-root>
</body>
</html>
```

- [ ] **Step 6: Create main.ts**

Create `IdentityServer/src/IdentityServer.Admin/src/main.ts`:

```typescript
import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

bootstrapApplication(App, appConfig).catch((err) => console.error(err));
```

- [ ] **Step 7: Create styles.scss**

Create `IdentityServer/src/IdentityServer.Admin/src/styles.scss`:

```scss
body {
  margin: 0;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  background: #f5f5f5;
  color: #333;
}

* {
  box-sizing: border-box;
}
```

- [ ] **Step 8: Create auth.service.ts**

Create `IdentityServer/src/IdentityServer.Admin/src/app/auth/auth.service.ts`:

```typescript
import { Injectable } from '@angular/core';
import { UserManager, User, WebStorageStateStore } from 'oidc-client-ts';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private userManager: UserManager;

  constructor() {
    this.userManager = new UserManager({
      authority: 'http://localhost:5000',
      client_id: 'dourt-admin',
      redirect_uri: 'http://localhost:4200/callback',
      post_logout_redirect_uri: 'http://localhost:4200',
      response_type: 'code',
      scope: 'openid profile email roles admin-api offline_access',
      userStore: new WebStorageStateStore({ store: window.localStorage }),
    });
  }

  getUser(): Promise<User | null> {
    return this.userManager.getUser();
  }

  login(): Promise<void> {
    return this.userManager.signinRedirect();
  }

  async handleCallback(): Promise<User> {
    const user = await this.userManager.signinRedirectCallback();
    return user;
  }

  logout(): Promise<void> {
    return this.userManager.signoutRedirect();
  }

  async getAccessToken(): Promise<string | null> {
    const user = await this.userManager.getUser();
    return user?.access_token ?? null;
  }
}
```

- [ ] **Step 9: Create auth.guard.ts**

Create `IdentityServer/src/IdentityServer.Admin/src/app/auth/auth.guard.ts`:

```typescript
import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { AuthService } from './auth.service';

@Injectable({ providedIn: 'root' })
export class AuthGuard implements CanActivate {
  constructor(private auth: AuthService, private router: Router) {}

  async canActivate(): Promise<boolean> {
    const user = await this.auth.getUser();
    if (user && !user.expired) return true;
    this.auth.login();
    return false;
  }
}
```

- [ ] **Step 10: Create auth.interceptor.ts**

Create `IdentityServer/src/IdentityServer.Admin/src/app/auth/auth.interceptor.ts`:

```typescript
import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent } from '@angular/common/http';
import { Observable, from, switchMap } from 'rxjs';
import { AuthService } from './auth.service';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  constructor(private auth: AuthService) {}

  intercept(req: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    return from(this.auth.getAccessToken()).pipe(
      switchMap(token => {
        if (token) {
          req = req.clone({ setHeaders: { Authorization: `Bearer ${token}` } });
        }
        return next.handle(req);
      })
    );
  }
}
```

- [ ] **Step 11: Create api.service.ts**

Create `IdentityServer/src/IdentityServer.Admin/src/app/core/api.service.ts`:

```typescript
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { PagedResult, UserDto, RoleDto, AuditLogDto } from './models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private baseUrl = 'http://localhost:5000/api';

  constructor(private http: HttpClient) {}

  getUsers(page = 1, pageSize = 10, search?: string): Observable<PagedResult<UserDto>> {
    let url = `${this.baseUrl}/users?page=${page}&pageSize=${pageSize}`;
    if (search) url += `&search=${search}`;
    return this.http.get<PagedResult<UserDto>>(url);
  }

  getUser(id: string): Observable<UserDto> {
    return this.http.get<UserDto>(`${this.baseUrl}/users/${id}`);
  }

  createUser(user: Partial<UserDto> & { password: string }): Observable<{ id: string }> {
    return this.http.post<{ id: string }>(`${this.baseUrl}/users`, user);
  }

  updateUser(id: string, user: Partial<UserDto>): Observable<void> {
    return this.http.put<void>(`${this.baseUrl}/users/${id}`, user);
  }

  deleteUser(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/users/${id}`);
  }

  lockUser(id: string, lock: boolean): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/users/${id}/lock`, { lock });
  }

  getRoles(): Observable<RoleDto[]> {
    return this.http.get<RoleDto[]>(`${this.baseUrl}/roles`);
  }

  createRole(name: string): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/roles`, { name });
  }

  updateRole(id: string, name: string): Observable<void> {
    return this.http.put<void>(`${this.baseUrl}/roles/${id}`, { name });
  }

  deleteRole(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/roles/${id}`);
  }

  getAuditLogs(page = 1, pageSize = 20): Observable<PagedResult<AuditLogDto>> {
    return this.http.get<PagedResult<AuditLogDto>>(
      `${this.baseUrl}/audit-logs?page=${page}&pageSize=${pageSize}`
    );
  }
}
```

- [ ] **Step 12: Create models.ts**

Create `IdentityServer/src/IdentityServer.Admin/src/app/core/models.ts`:

```typescript
export interface PagedResult<T> {
  items: T[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface UserDto {
  id: string;
  userName: string;
  email: string;
  fullName?: string;
  avatarUrl?: string;
  isActive: boolean;
  isLocked: boolean;
  lockoutEnd?: string;
  createdAt: string;
  lastLoginAt?: string;
  roles: string[];
}

export interface RoleDto {
  id: string;
  name: string;
  userCount: number;
}

export interface AuditLogDto {
  id: string;
  userId?: string;
  userName?: string;
  action: string;
  entityType: string;
  entityId?: string;
  oldValues?: string;
  newValues?: string;
  timestamp: string;
  ipAddress?: string;
}
```

- [ ] **Step 13: Create app.config.ts**

Create `IdentityServer/src/IdentityServer.Admin/src/app/app.config.ts`:

```typescript
import { ApplicationConfig, importProvidersFrom } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, HTTP_INTERCEPTORS, withInterceptorsFromDi } from '@angular/common/http';
import { routes } from './app.routes';
import { AuthInterceptor } from './auth/auth.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideHttpClient(withInterceptorsFromDi()),
    { provide: HTTP_INTERCEPTORS, useClass: AuthInterceptor, multi: true },
  ]
};
```

- [ ] **Step 14: Create app.routes.ts**

Create `IdentityServer/src/IdentityServer.Admin/src/app/app.routes.ts`:

```typescript
import { Routes } from '@angular/router';
import { AuthGuard } from './auth/auth.guard';
import { Dashboard } from './dashboard/dashboard';
import { UserList } from './users/user-list';
import { UserDetail } from './users/user-detail';
import { RoleList } from './roles/role-list';

export const routes: Routes = [
  { path: '', redirectTo: '/dashboard', pathMatch: 'full' },
  { path: 'dashboard', component: Dashboard, canActivate: [AuthGuard] },
  { path: 'users', component: UserList, canActivate: [AuthGuard] },
  { path: 'users/:id', component: UserDetail, canActivate: [AuthGuard] },
  { path: 'roles', component: RoleList, canActivate: [AuthGuard] },
];
```

- [ ] **Step 15: Create app.ts**

Create `IdentityServer/src/IdentityServer.Admin/src/app/app.ts`:

```typescript
import { Component } from '@angular/core';
import { RouterOutlet, RouterLink } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  title = 'Dourt Identity Admin';
}
```

- [ ] **Step 16: Create app.html**

Create `IdentityServer/src/IdentityServer.Admin/src/app/app.html`:

```html
<nav>
  <a routerLink="/dashboard">Dashboard</a>
  <a routerLink="/users">Users</a>
  <a routerLink="/roles">Roles</a>
</nav>
<main>
  <router-outlet />
</main>
```

- [ ] **Step 17: Create app.scss**

Create `IdentityServer/src/IdentityServer.Admin/src/app/app.scss`:

```scss
nav {
  background: #1a1a2e;
  padding: 1rem;
  display: flex;
  gap: 1.5rem;

  a {
    color: #e0e0e0;
    text-decoration: none;
    font-weight: 500;

    &:hover { color: #fff; }
  }
}

main {
  padding: 2rem;
  max-width: 1200px;
  margin: 0 auto;
}
```

- [ ] **Step 18: Commit**

```bash
git add IdentityServer/src/IdentityServer.Admin/
git commit -m "feat: scaffold Angular admin SPA with auth and core services"
```

---

### Task 11: Angular Admin SPA — Dashboard & User Pages

**Files:**
- Create: `IdentityServer/src/IdentityServer.Admin/src/app/dashboard/dashboard.ts`
- Create: `IdentityServer/src/IdentityServer.Admin/src/app/dashboard/dashboard.html`
- Create: `IdentityServer/src/IdentityServer.Admin/src/app/users/user-list.ts`
- Create: `IdentityServer/src/IdentityServer.Admin/src/app/users/user-list.html`
- Create: `IdentityServer/src/IdentityServer.Admin/src/app/users/user-detail.ts`
- Create: `IdentityServer/src/IdentityServer.Admin/src/app/users/user-detail.html`
- Create: `IdentityServer/src/IdentityServer.Admin/src/app/users/user-form.ts`
- Create: `IdentityServer/src/IdentityServer.Admin/src/app/users/user-form.html`

- [ ] **Step 1: Create dashboard component**

Create `IdentityServer/src/IdentityServer.Admin/src/app/dashboard/dashboard.ts`:

```typescript
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../core/api.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.html',
})
export class Dashboard implements OnInit {
  totalUsers = 0;
  activeUsers = 0;
  lockedUsers = 0;

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.api.getUsers(1, 1).subscribe(r => this.totalUsers = r.totalCount);
    this.api.getUsers(1, 1, undefined, true).subscribe(r => this.activeUsers = r.totalCount);
  }
}
```

- [ ] **Step 2: Create dashboard.html**

Create `IdentityServer/src/IdentityServer.Admin/src/app/dashboard/dashboard.html`:

```html
<h1>Dashboard</h1>
<div class="stats">
  <div class="card">
    <h3>Total Users</h3>
    <p>{{ totalUsers }}</p>
  </div>
  <div class="card">
    <h3>Active Users</h3>
    <p>{{ activeUsers }}</p>
  </div>
  <div class="card">
    <h3>Locked Users</h3>
    <p>{{ lockedUsers }}</p>
  </div>
</div>
```

- [ ] **Step 3: Create user-list component**

Create `IdentityServer/src/IdentityServer.Admin/src/app/users/user-list.ts`:

```typescript
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../core/api.service';
import { UserDto } from '../core/models';
import { UserForm } from './user-form';

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, UserForm],
  templateUrl: './user-list.html',
})
export class UserList implements OnInit {
  users: UserDto[] = [];
  totalCount = 0;
  page = 1;
  pageSize = 10;
  search = '';
  showForm = false;

  get totalPages(): number {
    return Math.ceil(this.totalCount / this.pageSize);
  }

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.api.getUsers(this.page, this.pageSize, this.search)
      .subscribe(r => {
        this.users = r.items;
        this.totalCount = r.totalCount;
      });
  }

  searchUsers(): void {
    this.page = 1;
    this.loadUsers();
  }

  toggleLock(user: UserDto): void {
    this.api.lockUser(user.id, !user.isLocked).subscribe(() => this.loadUsers());
  }

  deleteUser(id: string): void {
    if (confirm('Deactivate this user?')) {
      this.api.deleteUser(id).subscribe(() => this.loadUsers());
    }
  }

  onCreated(): void {
    this.showForm = false;
    this.loadUsers();
  }
}
```

- [ ] **Step 4: Create user-list.html**

Create `IdentityServer/src/IdentityServer.Admin/src/app/users/user-list.html`:

```html
<h1>Users</h1>

<div class="toolbar">
  <input [(ngModel)]="search" placeholder="Search users..." (keyup.enter)="searchUsers()" />
  <button (click)="searchUsers()">Search</button>
  <button class="primary" (click)="showForm = true">+ New User</button>
</div>

@if (showForm) {
  <app-user-form (created)="onCreated()" (cancel)="showForm = false" />
}

<table>
  <thead>
    <tr>
      <th>Email</th>
      <th>Name</th>
      <th>Roles</th>
      <th>Status</th>
      <th>Actions</th>
    </tr>
  </thead>
  <tbody>
    @for (user of users; track user.id) {
      <tr>
        <td><a [routerLink]="['/users', user.id]">{{ user.email }}</a></td>
        <td>{{ user.fullName }}</td>
        <td>{{ user.roles.join(', ') }}</td>
        <td>
          @if (!user.isActive) { <span class="badge inactive">Inactive</span> }
          @else if (user.isLocked) { <span class="badge locked">Locked</span> }
          @else { <span class="badge active">Active</span> }
        </td>
        <td>
          <button (click)="toggleLock(user)">{{ user.isLocked ? 'Unlock' : 'Lock' }}</button>
          <button (click)="deleteUser(user.id)">Deactivate</button>
        </td>
      </tr>
    }
  </tbody>
</table>

<div class="pagination">
  <button (click)="page = page - 1; loadUsers()" [disabled]="page <= 1">Previous</button>
  <span>Page {{ page }} of {{ totalPages }}</span>
  <button (click)="page = page + 1; loadUsers()" [disabled]="page * pageSize >= totalCount">Next</button>
</div>
```

- [ ] **Step 5: Create user-form component**

Create `IdentityServer/src/IdentityServer.Admin/src/app/users/user-form.ts`:

```typescript
import { Component, EventEmitter, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../core/api.service';

@Component({
  selector: 'app-user-form',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './user-form.html',
})
export class UserForm {
  @Output() created = new EventEmitter<void>();
  @Output() cancel = new EventEmitter<void>();

  email = '';
  password = '';
  fullName = '';

  constructor(private api: ApiService) {}

  submit(): void {
    this.api.createUser({
      email: this.email,
      userName: this.email,
      password: this.password,
      fullName: this.fullName,
    }).subscribe(() => this.created.emit());
  }
}
```

- [ ] **Step 6: Create user-form.html**

Create `IdentityServer/src/IdentityServer.Admin/src/app/users/user-form.html`:

```html
<div class="form-card">
  <h3>Create User</h3>
  <input [(ngModel)]="email" placeholder="Email" type="email" />
  <input [(ngModel)]="fullName" placeholder="Full Name" />
  <input [(ngModel)]="password" placeholder="Password" type="password" />
  <div class="form-actions">
    <button class="primary" (click)="submit()">Create</button>
    <button (click)="cancel.emit()">Cancel</button>
  </div>
</div>
```

- [ ] **Step 7: Create user-detail component**

Create `IdentityServer/src/IdentityServer.Admin/src/app/users/user-detail.ts`:

```typescript
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../core/api.service';
import { UserDto, AuditLogDto } from '../core/models';

@Component({
  selector: 'app-user-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './user-detail.html',
})
export class UserDetail implements OnInit {
  user: UserDto | null = null;
  auditLogs: AuditLogDto[] = [];
  editing = false;
  editFullName = '';

  constructor(
    private route: ActivatedRoute,
    private api: ApiService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id')!;
    this.api.getUser(id).subscribe(u => {
      this.user = u;
      this.editFullName = u.fullName ?? '';
    });
    this.api.getAuditLogs(1, 20).subscribe(r => {
      this.auditLogs = r.items.filter(a => a.entityId === id);
    });
  }

  save(): void {
    this.api.updateUser(this.user!.id, { fullName: this.editFullName })
      .subscribe(() => {
        this.user!.fullName = this.editFullName;
        this.editing = false;
      });
  }

  toggleLock(): void {
    this.api.lockUser(this.user!.id, !this.user!.isLocked)
      .subscribe(() => this.user!.isLocked = !this.user!.isLocked);
  }
}
```

- [ ] **Step 8: Create user-detail.html**

Create `IdentityServer/src/IdentityServer.Admin/src/app/users/user-detail.html`:

```html
@if (user) {
  <a routerLink="/users">&larr; Back to Users</a>
  <h1>{{ user.email }}</h1>

  <div class="detail-card">
    <p><strong>Name:</strong>
      @if (editing) {
        <input [(ngModel)]="editFullName" />
        <button (click)="save()">Save</button>
        <button (click)="editing = false">Cancel</button>
      } @else {
        {{ user.fullName || '—' }}
        <button (click)="editing = true">Edit</button>
      }
    </p>
    <p><strong>Active:</strong> {{ user.isActive ? 'Yes' : 'No' }}</p>
    <p><strong>Locked:</strong> {{ user.isLocked ? 'Yes' : 'No' }}</p>
    <p><strong>Roles:</strong> {{ user.roles.join(', ') }}</p>
    <p><strong>Created:</strong> {{ user.createdAt | date }}</p>
    <p><strong>Last Login:</strong> {{ (user.lastLoginAt | date) || 'Never' }}</p>
    <button (click)="toggleLock()">{{ user.isLocked ? 'Unlock' : 'Lock' }} Account</button>
  </div>

  <h2>Audit Log</h2>
  <table>
    <thead>
      <tr><th>Action</th><th>Timestamp</th><th>IP</th></tr>
    </thead>
    <tbody>
      @for (log of auditLogs; track log.id) {
        <tr>
          <td>{{ log.action }}</td>
          <td>{{ log.timestamp | date:'medium' }}</td>
          <td>{{ log.ipAddress }}</td>
        </tr>
      }
    </tbody>
  </table>
}
```

- [ ] **Step 9: Commit**

```bash
git add IdentityServer/src/IdentityServer.Admin/src/app/dashboard/
git add IdentityServer/src/IdentityServer.Admin/src/app/users/
git commit -m "feat: add dashboard and user management pages"
```

---

### Task 12: Angular Admin SPA — Role Pages

**Files:**
- Create: `IdentityServer/src/IdentityServer.Admin/src/app/roles/role-list.ts`
- Create: `IdentityServer/src/IdentityServer.Admin/src/app/roles/role-list.html`
- Create: `IdentityServer/src/IdentityServer.Admin/src/app/roles/role-form.ts`
- Create: `IdentityServer/src/IdentityServer.Admin/src/app/roles/role-form.html`

- [ ] **Step 1: Create role-list component**

Create `IdentityServer/src/IdentityServer.Admin/src/app/roles/role-list.ts`:

```typescript
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../core/api.service';
import { RoleDto } from '../core/models';
import { RoleForm } from './role-form';

@Component({
  selector: 'app-role-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RoleForm],
  templateUrl: './role-list.html',
})
export class RoleList implements OnInit {
  roles: RoleDto[] = [];
  showForm = false;
  editingRole: RoleDto | null = null;

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.loadRoles();
  }

  loadRoles(): void {
    this.api.getRoles().subscribe(r => this.roles = r);
  }

  deleteRole(id: string): void {
    if (confirm('Delete this role?')) {
      this.api.deleteRole(id).subscribe(() => this.loadRoles());
    }
  }

  onCreated(): void {
    this.showForm = false;
    this.loadRoles();
  }
}
```

- [ ] **Step 2: Create role-list.html**

Create `IdentityServer/src/IdentityServer.Admin/src/app/roles/role-list.html`:

```html
<h1>Roles</h1>

<button class="primary" (click)="showForm = true">+ New Role</button>

@if (showForm) {
  <app-role-form (created)="onCreated()" (cancel)="showForm = false" />
}

<table>
  <thead>
    <tr><th>Name</th><th>Users</th><th>Actions</th></tr>
  </thead>
  <tbody>
    @for (role of roles; track role.id) {
      <tr>
        <td>{{ role.name }}</td>
        <td>{{ role.userCount }}</td>
        <td>
          <button (click)="deleteRole(role.id)">Delete</button>
        </td>
      </tr>
    }
  </tbody>
</table>
```

- [ ] **Step 3: Create role-form component**

Create `IdentityServer/src/IdentityServer.Admin/src/app/roles/role-form.ts`:

```typescript
import { Component, EventEmitter, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../core/api.service';

@Component({
  selector: 'app-role-form',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './role-form.html',
})
export class RoleForm {
  @Output() created = new EventEmitter<void>();
  @Output() cancel = new EventEmitter<void>();

  name = '';

  constructor(private api: ApiService) {}

  submit(): void {
    this.api.createRole(this.name).subscribe(() => this.created.emit());
  }
}
```

- [ ] **Step 4: Create role-form.html**

Create `IdentityServer/src/IdentityServer.Admin/src/app/roles/role-form.html`:

```html
<div class="form-card">
  <h3>Create Role</h3>
  <input [(ngModel)]="name" placeholder="Role name" />
  <div class="form-actions">
    <button class="primary" (click)="submit()">Create</button>
    <button (click)="cancel.emit()">Cancel</button>
  </div>
</div>
```

- [ ] **Step 5: Commit**

```bash
git add IdentityServer/src/IdentityServer.Admin/src/app/roles/
git commit -m "feat: add role management pages"
```

---

### Task 13: Add Global Styles for Admin SPA

**File:**
- Modify: `IdentityServer/src/IdentityServer.Admin/src/styles.scss`

- [ ] **Step 1: Update styles.scss with full admin theme**

```scss
body {
  margin: 0;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  background: #f5f5f5;
  color: #333;
}

* { box-sizing: border-box; }

table {
  width: 100%;
  border-collapse: collapse;
  background: white;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);

  th, td {
    padding: 0.75rem 1rem;
    text-align: left;
    border-bottom: 1px solid #eee;
  }

  th {
    background: #fafafa;
    font-weight: 600;
  }
}

button {
  padding: 0.5rem 1rem;
  border: 1px solid #ccc;
  border-radius: 4px;
  background: white;
  cursor: pointer;
  font-size: 0.875rem;

  &:hover { background: #f0f0f0; }

  &.primary {
    background: #1a1a2e;
    color: white;
    border-color: #1a1a2e;

    &:hover { background: #2d2d4e; }
  }

  & + button { margin-left: 0.5rem; }
}

input {
  padding: 0.5rem;
  border: 1px solid #ccc;
  border-radius: 4px;
  font-size: 0.875rem;
  width: 100%;

  & + &, & + button { margin-top: 0.5rem; }
}

.toolbar {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 1rem;
  align-items: center;

  input { max-width: 300px; }
  button { white-space: nowrap; }
}

.badge {
  display: inline-block;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-size: 0.75rem;
  font-weight: 600;

  &.active { background: #e8f5e9; color: #2e7d32; }
  &.inactive { background: #fce4ec; color: #c62828; }
  &.locked { background: #fff3e0; color: #e65100; }
}

.stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
  margin-bottom: 2rem;

  .card {
    background: white;
    padding: 1.5rem;
    border-radius: 8px;
    box-shadow: 0 1px 3px rgba(0,0,0,0.1);

    h3 { margin: 0 0 0.5rem; font-size: 0.875rem; color: #666; }
    p { margin: 0; font-size: 2rem; font-weight: 700; }
  }
}

.detail-card {
  background: white;
  padding: 1.5rem;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
  margin-bottom: 2rem;

  p { margin: 0.5rem 0; }
}

.form-card {
  background: white;
  padding: 1.5rem;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
  margin-bottom: 1rem;

  h3 { margin: 0 0 1rem; }

  .form-actions {
    margin-top: 1rem;
    display: flex;
    gap: 0.5rem;
  }
}

.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 1rem;
  margin-top: 1rem;
}
```

- [ ] **Step 2: Commit**

```bash
git add IdentityServer/src/IdentityServer.Admin/src/styles.scss
git commit -m "style: add admin SPA global styles"
```

---

### Task 14: Verify Full Stack Build

- [ ] **Step 1: Build .NET solution**

```bash
dotnet build --configuration Release
```

Expected: All 4 projects build with no errors.

- [ ] **Step 2: Install npm dependencies**

```bash
npm install
```

(workdir: `IdentityServer/src/IdentityServer.Admin`)

Expected: All npm packages install successfully.

- [ ] **Step 3: Build Angular app**

```bash
npx ng build
```

(workdir: `IdentityServer/src/IdentityServer.Admin`)

Expected: Angular app builds with no errors.

- [ ] **Step 4: Run the identity server**

```bash
dotnet run --project src/IdentityServer.Web/IdentityServer.Web.csproj
```

(workdir: `IdentityServer`)

Expected: Server starts on `http://localhost:5000`. Database `DourtIdentity` is created, migrations run, seed data inserted.

- [ ] **Step 5: Test token endpoint**

```bash
curl -X POST http://localhost:5000/connect/token \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "grant_type=password&username=admin@dourt.com&password=v*7Un8b4rcN@<-RN&scope=openid profile roles admin-api offline_access"
```

Expected: Returns JWT access token + refresh token.

- [ ] **Step 6: Test users API**

```bash
TOKEN="<access_token_from_above>"
curl http://localhost:5000/api/users \
  -H "Authorization: Bearer $TOKEN"
```

Expected: Returns list with admin user.

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "feat: complete Identity Server implementation with Angular admin SPA"
```

---

## Spec Coverage Verification

| Spec Requirement | Tasks |
|---|---|
| Clean Architecture (Domain/Application/Infrastructure/Web) | Task 1 |
| ApplicationUser + ApplicationRole entities | Task 2 |
| CQRS with MediatR | Tasks 3-6 |
| ASP.NET Core Identity | Task 7 |
| OpenIddict + token endpoint | Task 8 |
| Auth endpoints (register, forgot/reset password, userinfo) | Task 9 |
| User CRUD API | Task 9 |
| Role CRUD API | Task 9 |
| Audit log API | Task 9 |
| Audit logging pipeline | Task 3, Task 7 |
| Angular admin SPA | Tasks 10-13 |
| OIDC auth in Angular | Task 10 |
| Dashboard, user list, user detail pages | Task 11 |
| Role list page | Task 12 |
| Seed data (admin user, roles, OpenIddict app) | Task 7-8 |
| EF Core migrations | Task 8 (auto-migration on startup) |
| SQL Server connection | Task 8 |
