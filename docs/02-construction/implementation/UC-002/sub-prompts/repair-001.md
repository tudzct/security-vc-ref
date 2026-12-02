# Bug-fixing Sub-prompt

## Run context

- Use case: UC-002 — Sign In
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-002-security-coding-prompt.md` (Approved)
- Repair iteration: 1
- Repair ID and sub-prompt path: `repair-001 / docs/02-construction/implementation/UC-002/sub-prompts/repair-001.md`
- Category / trigger: `technical / compile`
- Repair model requested/effective ID, snapshot, reasoning effort/mode: requested `gpt-5.6-luna`, `medium`, `standard`; effective telemetry unavailable.
- Error source: Backend Docker Compose build
- Error evidence: `docker compose --progress plain --env-file finalsource/.env -f finalsource/compose.yaml build backend` exits 1. TypeScript TS2339 at `finalsource/be/src/main.ts:13`: Property `set` does not exist on `INestApplication<any>` for `app.set('trust proxy', 1)`.
- Error fingerprint: `TS2339-INestApplication-set-trust-proxy`
- Expected behavior / unmet requirement IDs: Restore the approved one-proxy client-IP derivation without changing the authentication or rate-limit policy. No SR is directly repaired by this technical correction.
- Source revision before repair: `sha256:d961cb1348f235b6b07c41d9b96b5762e10a1adbfd0f290045f59c0253339188`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch milliseconds: `2026-12-02T10:39:03.604+07:00` / `1796182743605`.

## Objective

Fix only the evidenced TypeScript compile error. Preserve the approved login behavior, one trusted proxy assumption, and safe client-IP derivation.

## Mandatory boundaries

- Inspect the current implementation and identify the root cause before editing.
- Make the smallest coherent change necessary for this compile error.
- Do not change business rules, API contracts, schema, authentication/rate-limit policy, dependencies, endpoints, or unrelated UI.
- Do not weaken validation or Prompt E controls, or add tests/test cases.

## Root cause and correction

`NestFactory.create()` infers `INestApplication`, whose public type does not expose the Express adapter's `set()` method. Retain the concrete Express adapter type and call the existing supported `set('trust proxy', 1)` before listening, preserving the intended single-proxy trust setting.

## Completion evidence

Re-run the permitted backend Docker Compose build that exposed the error. Record the post-correction source revision, build result, automatic end timestamp and any remaining issue in the canonical UC-002 run audit.

- Automatic end ISO / epoch milliseconds: `2026-12-02T10:40:17.240+07:00` / `1796182817241`.
- Duration: `73.636` seconds.
- Source revision after repair: `sha256:59ccd8c7ecb44a22321c3fabeabff74093f33bece23e4f366eb475ff9ae3fd47` (SHA-256 over sorted relative paths and file bytes under `finalsource/`, excluding `.git` and `node_modules`).
- Result: backend Docker Compose build passed; Nest compilation, dependency pruning and runtime image creation completed.
