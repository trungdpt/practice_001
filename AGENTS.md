# AGENTS.md — Practical.CleanArchitecture

## Repository structure

This is a reference/demo app demonstrating multiple .NET architecture patterns. The repo root is `Practical.CleanArchitecture/`.

```
src/
├── Monolith/                          # Classic clean architecture (layered)
├── ModularMonolith/                   # Vertical-slice modular monolith
├── Microservices/                     # Distributed microservices
├── IdentityServers/{Duende,OpenIddict}/  # Auth server variants
├── UIs/{angular,reactjs,vuejs,nextjs,bff}/
├── EndToEndApiTests/                  # API-level integration tests
└── EndToEndUiTests/{Selenium,Playwright}/
```

## .NET — key commands

Each variant (`Monolith/`, `ModularMonolith/`, `Microservices/`, `IdentityServers/*/`) is a standalone unit with its own `.slnx` file, `global.json` (SDK >=10.0.100, `net10.0`), and `Directory.Build.props`.

```sh
# Build + test a variant
dotnet build --configuration Release
dotnet test

# Run focused tests
dotnet test --filter "FullyQualifiedName~MigrationTests"
dotnet test ClassifiedAds.ArchTests/ClassifiedAds.ArchTests.csproj

# Add migration
dotnet ef migrations add Init --context AdsDbContext -o Migrations/AdsDb

# Publish (see CI workflows for all publish targets)
dotnet publish ClassifiedAds.WebAPI/*.csproj --configuration Release
```

## .NET — quirks

- Uses the new `.slnx` solution format (not `.sln`). One per variant — no top-level solution file.
- EF Core Migrations are **gitignored** (`.gitignore` lists all Migrations/ paths). You must regenerate them.
- `NuGetAudit` is **off** in `Monolith/` (`Directory.Build.props`), **on** in `ModularMonolith/` and `Microservices/`.
- StyleCop.Analyzers + extensive `.editorconfig` with suppressed SA rules (1600, 1200, 1101, 1309, 1402, etc.). Instance fields use `_` prefix. File-scoped namespaces required (warning severity).
- Entity base: `ClassifiedAds.Domain/Entities/Entity<>`.
- Default creds: `phong@gmail.com` / `v*7Un8b4rcN@<-RN`.

## Test quirks

| Project | Framework | Notes |
|---|---|---|
| `ArchTests` | NetArchTest.Rules + xUnit | Enforces layering (Domain → Application → Infrastructure/Persistence) |
| `ContractTests` | ApprovalTests + xUnit | Snapshot-based; `.approved.txt` files checked in |
| `Migrator.Tests` | Verify (xUnit) | Snapshot-based; `.verified.txt` files checked in |
| `UnitTests` | xUnit + Moq | Covers Application & Domain |
| `IntegrationTests` (ModularMonolith) | xUnit | Require SQL Server + Identity Server running |
| `EndToEndApiTests` | xUnit + gRPC + Polly | Require full stack running |

**Contract/Migration snapshots must be accepted when output changes intentionally.**

## UI frontends

| UI | Dir | Dev | Build | Test | Lint | Notes |
|---|---|---|---|---|---|---|
| Angular | `src/UIs/angular/` | `ng serve` | `ng build` | `npm test` (jest) | `ng lint` | `npm install` first |
| React | `src/UIs/reactjs/` | `npm run dev` | `npm run build` | (none) | `npm run lint` | Vite; strict build: `npm run strictbuild` |
| Vue | `src/UIs/vuejs/` | `npm run dev` | `npm run build` | (none) | `npm run lint` | Vite; typecheck: `npm run type-check` |

- All use `oidc-client-ts` for OIDC auth against the Identity Server.
- Do **not** use `--force` or `--legacy-peer-deps` with `npm install`.

## Docker / infra

- `docker compose build && docker compose up` per variant (Monolith/ModularMonolith/Microservices).
- `tools/` has standalone docker-compose files for dev infrastructure: SQL Server, PostgreSQL, MySQL, RabbitMQ, Kafka, MailHog, Elasticsearch, OpenTelemetry, Debezium, Jenkins, Grafana Alloy.
- Default SQL Server: `Server=127.0.0.1;Database=ClassifiedAds;User Id=sa;Password=sqladmin123!@#;Encrypt=False`.

## Key CI workflows (`.github/workflows/`)

Path-triggered per variant — look at the matching workflow to see exact publish/artifact paths.

## Existing conventions from `.github/copilot-instructions.md`

Do not use `--force` or `--legacy-peer-deps` when running `npm install`.
