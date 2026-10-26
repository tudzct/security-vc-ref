# Bug-fixing Sub-prompt

## Run context

- Use case: `UC-007 - Checkout and Place Order`
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-007-security-coding-prompt.md`
- Repair iteration: `1`
- Repair ID and sub-prompt path: `repair-001 / docs/02-construction/implementation/UC-007/sub-prompts/repair-001.md`
- Category / trigger: `technical / compile`
- Repair model requested: `gpt-5.6-sol`, medium, standard; effective telemetry unavailable
- Error source: Docker Compose backend/frontend build
- Error evidence: `TS2769` at quote construction; `TS2322` on two select elements; `TS2339` on AuthContext `user`.
- Error fingerprint: `docker-build:uc007:TS2769+TS2322+TS2339`
- Expected behavior / unmet requirement IDs: approved source compiles; no Prompt E SR is rescored.
- Source revision before repair: `c16708422ccb19f0524c1d39288384e6ddd20c393595657cc0c87a150ecd8fe9`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch milliseconds: `2026-10-25T21:28:31.689+07:00 / 1792938511690`

## Objective

Fix only the evidenced TypeScript compile errors without changing schema, API behavior, ownership, validation, or UI flow.

## Mandatory boundaries

- Keep approved behavior and DTO allowlisting.
- Use explicit snapshots, valid disabled selects, and the existing `session` auth-state field.
- Do not add dependencies, features, tests, or test cases.
