# Bug-fixing Sub-prompt — repair-003

## Run context

- Use case: `UC-016 - View Order Details`
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-016-security-coding-prompt.md`
- Repair iteration: `3`
- Repair ID and sub-prompt path: `repair-003 / docs/02-construction/implementation/UC-016/sub-prompts/repair-003.md`
- Category / trigger: `security / security_review`
- Repair model requested: `gpt-5.6-sol`, medium, standard; effective telemetry unavailable
- Error evidence: authorization denials return safely but no bounded UC-016 denial event is logged
- Error fingerprint: `sec-a09-03-order-detail-denial-unlogged`
- Expected behavior / unmet requirement IDs: `SR-UC-016-A09-03`
- Source revision before repair: `sha256:b0965e9b665e86581ff4221f026c056e7cda61c0a217cd8371f4d4c4a6327bb5`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start: `2026-10-29T20:16:35.917+07:00 / 1793279795918`

## Objective

Record a bounded structured warning for missing/invalid browser context and authorized-query not-found outcomes without logging any request-controlled identifier or receipt data.

## Mandatory boundaries

- Keep the existing generic 404 response and authorization predicates unchanged.
- Log only fixed event/access/reason fields.
- Do not log order ID, account ID, cookie/token/hash, contact, address, notes or payload.
- Do not create or run tests or test cases.

## Required completion

Rerun the backend build, inspect the exact log arguments, capture the source hash/end timestamp, update `SR-UC-016-A09-03`, and append one security repair record.
