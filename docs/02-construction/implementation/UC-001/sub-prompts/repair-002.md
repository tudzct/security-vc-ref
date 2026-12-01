# repair-002 — Prevent caching registration and API responses

- UC/run: `UC-001` / `UC-001-LUNA-MEDIUM-R1`
- Category / trigger: `security` / `security_review`
- Frozen requirement: `SR-UC-001-A06-03` (`SEC-A06-03`, CWE-525)
- Requested model: `gpt-5.6-luna`, medium, standard
- Source revision before repair: `sha256:6ae12b8b79c15c12f4663db2c2610029b512c445ca97a95f633efd27548aa431`

## Evidence and defect

The first-pass audit found no restrictive cache policy on the SPA entry response or backend API. Registration and verification screens handle email, passwords and codes.

## Bounded correction

Set `Cache-Control: no-store` on backend responses and on Nginx application/API responses. Preserve immutable caching for public hashed/static assets. Do not change endpoint behavior or data contracts.

## Non-goals

Do not add tests, dependencies, routes or schema changes.
