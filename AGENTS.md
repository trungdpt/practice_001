# AGENTS.md

Root is a multi-project workspace. Each subdirectory is an independent project with its own solution and toolchain. Do not assume shared config.

## Projects at a glance

| Dir | Kind | Language | Note |
|---|---|---|---|
| `CleanArchitecture/` | Jason Taylor's `ca-sln` template | .NET 10 + Angular/React | Install: `dotnet new ca-sln` |
| `Dourt/` | In-progress apps (MyApp, OpenMe) | .NET 10 + Angular 22 | OpenMe uses PdfSharpCore + ImageSharp |
| `Practical.CleanArchitecture/` | Multi-architecture reference/demo | .NET 10 + multiple UIs | **Main project** — see section below |
| `WebApp/` | Scaffold app | .NET 10 + Angular 22 | Early stage, itext7 PDF |
| `awesome-claude-skills/` | Superpowers skill library | Plugin defs | Read-only; don't modify |
| `PDFGenerator/` | Empty | — | Placeholder, skip |
| `src/` | Empty | — | Vestigial, skip |

## Practical.CleanArchitecture

Detailed reference/demo app at `Practical.CleanArchitecture/`. Architecture variants live under `src/`:

```
src/
├── Monolith/                          # Classic clean architecture (layered)
├── ModularMonolith/                   # Vertical-slice modular monolith
├── Microservices/                     # Distributed microservices
├── IdentityServers/{Duende,OpenIddict}/
├── UIs/{angular,reactjs,vuejs,nextjs,bff}/
├── EndToEndApiTests/
└── EndToEndUiTests/{Selenium,Playwright}/
```

### Commands (run inside a variant dir)

```sh
dotnet build --configuration Release
dotnet test
dotnet test --filter "FullyQualifiedName~MigrationTests"
dotnet test ClassifiedAds.ArchTests/ClassifiedAds.ArchTests.csproj
dotnet ef migrations add Init --context AdsDbContext -o Migrations/AdsDb
dotnet publish ClassifiedAds.WebAPI/*.csproj --configuration Release
```

### Variant structure

Each variant (`Monolith/`, `ModularMonolith/`, `Microservices/`, `IdentityServers/*/`) is standalone: its own `.slnx`, `global.json` (SDK >=10.0.100, `net10.0`), and `Directory.Build.props`.

### .NET quirks

- `.slnx` format (not `.sln`). No top-level solution.
- EF Core Migrations are **gitignored** — must regenerate.
- `NuGetAudit` **off** in `Monolith/`, **on** in `ModularMonolith/` and `Microservices/`.
- StyleCop.Analyzers + strict `.editorconfig`. Instance fields use `_` prefix. File-scoped namespaces required (warning).
- Entity base: `ClassifiedAds.Domain/Entities/Entity<>`.
- Default creds: `phong@gmail.com` / `v*7Un8b4rcN@<-RN`.

### Test quirks

| Project | Framework | Notes |
|---|---|---|
| `ArchTests` | NetArchTest.Rules + xUnit | Layering enforcement |
| `ContractTests` | ApprovalTests + xUnit | Snapshot; `.approved.txt` checked in |
| `Migrator.Tests` | Verify (xUnit) | Snapshot; `.verified.txt` checked in |
| `UnitTests` | xUnit + Moq | Application & Domain |
| `IntegrationTests` (ModularMonolith) | xUnit | Needs SQL Server + Identity Server |
| `EndToEndApiTests` | xUnit + gRPC + Polly | Needs full stack |

Accept snapshot changes intentionally — update `.approved.txt` / `.verified.txt` as needed.

### UI frontends

| UI | Dir | Dev | Build | Test | Lint |
|---|---|---|---|---|---|
| Angular | `src/UIs/angular/` | `ng serve` | `ng build` | `npm test` (jest) | `ng lint` |
| React | `src/UIs/reactjs/` | `npm run dev` | `npm run build` | — | `npm run lint` |
| Vue | `src/UIs/vuejs/` | `npm run dev` | `npm run build` | — | `npm run lint` |

- All use `oidc-client-ts` for OIDC.
- Do **not** use `--force` or `--legacy-peer-deps` with `npm install`.
- React: strict build via `npm run strictbuild`. Vue: typecheck via `npm run type-check`.

### Docker / infra

```sh
docker compose build && docker compose up
```

`tools/` has standalone docker-compose files for: SQL Server, PostgreSQL, MySQL, RabbitMQ, Kafka, MailHog, Elasticsearch, OpenTelemetry, Debezium, Jenkins, Grafana Alloy.

Default SQL Server: `Server=127.0.0.1;Database=ClassifiedAds;User Id=sa;Password=sqladmin123!@#;Encrypt=False`.

### CI

Path-triggered per variant in `.github/workflows/`. Check the matching workflow for publish/artifact paths.

## Other projects

- **CleanArchitecture/**: Jason Taylor's template. Tests use NUnit (not xUnit). Functional tests use Aspire + Respawn. Acceptance tests use Reqnroll + Playwright.
- **Dourt/MyApp/**: .NET 10 API + .NET 8 Blazor component library.
- **Dourt/openme/**: .NET 10 API (PdfSharpCore, ImageSharp) + Angular 22 client. Run with `ng serve` from the client dir.
- **WebApp/**: .NET 10 API (itext7 PDF) + Angular 22. Run API from `src/Backend/`, UI from `src/UIs/angular/WebApp.FE/`.

## OpenCode config

`opencode.json` loads the `superpowers` plugin. Skills live in `awesome-claude-skills/`. No other OpenCode-specific config.
