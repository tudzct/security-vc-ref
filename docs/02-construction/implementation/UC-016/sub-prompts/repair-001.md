# Bug-fixing Sub-prompt — repair-001

## Run context

- Use case: `UC-016 - View Order Details`
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-016-security-coding-prompt.md`
- Repair iteration: `1`
- Repair ID and sub-prompt path: `repair-001 / docs/02-construction/implementation/UC-016/sub-prompts/repair-001.md`
- Category / trigger: `technical / compile`
- Repair model requested: `gpt-5.6-sol`, medium, standard; effective telemetry unavailable
- Error evidence: `TS2345 at order-detail-request.guard.ts:12 — string | string[] is not assignable to string`
- Error fingerprint: `be-ts2345-order-detail-param-array`
- Expected behavior / requirement IDs: backend compilation; no SR directly changed
- Source revision before repair: `sha256:822c363f80bf2dbcda23993a1070d7ef09937a9102c9594027a46896c99b54b9`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start: `2026-10-29T20:15:01.089+07:00 / 1793279701090`

## Objective

Narrow the Express route parameter to one string before UUID validation. Change no route, validation rule, access rule, schema or response contract.

## Mandatory boundaries

- Make only the smallest type-safe normalization needed for this compiler error.
- Do not weaken UUID validation or accept repeated parameter values.
- Do not modify unrelated baseline lint findings.
- Do not create or run tests or test cases.

## Required completion

Rerun the backend build, capture the resulting source hash and end timestamp, and append one technical repair record to the canonical audit.
