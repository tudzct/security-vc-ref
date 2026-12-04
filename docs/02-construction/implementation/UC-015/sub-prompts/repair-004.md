# Bug-fixing Sub-prompt: repair-004

## Run context

- Use case: UC-015 — View Account Order History
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-015-security-coding-prompt.md`
- Repair iteration: 4
- Repair ID and sub-prompt path: `repair-004 / docs/02-construction/implementation/UC-015/sub-prompts/repair-004.md`
- Category / trigger: technical / runtime
- Repair model requested/effective ID, snapshot, reasoning effort/mode: `gpt-5.6-luna` / unavailable / medium / standard
- Error source: Docker Compose runtime
- Error evidence: Backend container repeatedly restarts with Nest `UnknownDependenciesException`: `AccountOrdersService (AuthService, ?)` cannot resolve constructor argument index 1. The service typed its injected `DataSource` as `import('typeorm').DataSource`, so Nest emitted an `Object` injection token instead of the runtime DataSource token.
- Error fingerprint: `NestDI:AccountOrdersService-DataSource-token-Object`
- Expected behavior / unmet requirement IDs: Backend starts with the TypeORM DataSource injected for its read transaction; no frozen SR is directly targeted.
- Source revision before repair: `sha256:a7c2da6b38dd53db040510bb76503b20f559050a8af9aa4b630e9c0b8628133c`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch milliseconds: `2026-12-04T10:31:37.479+07:00 / 1796355097479`

## Objective

Import `DataSource` as a runtime TypeORM class and use it for constructor injection so Nest can resolve the provider.

## Mandatory boundaries

- Fix only the evidenced DI token issue in `finalsource/be/src/checkout/account-orders.service.ts`.
- Preserve the approved ownership/session behavior, API, schema and transaction isolation.
- Do not add tests or test cases. Rebuild the backend image with Docker Compose.

## Required completion

Record the Docker build result and source revision. Retry the runtime and record startup/health/migration evidence separately in the canonical audit.
