## Run context

- Use case: `UC-014 - Manage Browsing History`
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-014-security-coding-prompt.md` (Approved)
- Repair iteration: `4`
- Repair ID and sub-prompt path: `repair-004 / docs/02-construction/implementation/UC-014/sub-prompts/repair-004.md`
- Category / trigger: `TECHNICAL / RUNTIME`
- Repair model requested/effective ID, snapshot, reasoning effort/mode: `gpt-5.6-sol / unavailable / unavailable / medium / standard`
- Error source: `authenticated Docker smoke flow`
- Error evidence: `POST views returned 503, no state row was created; equivalent raw INSERT succeeds and rolls back, isolating the failure to insert-or-ignore state initialization.`
- Error fingerprint: `typeorm-insert-ignore-state-missing-uc014`
- Expected behavior / unmet requirement IDs: `Prompt A lazy state creation and concurrent duplicate handling; no frozen SR directly repaired`
- Source revision before repair: `sha256:b208d4b3006427912c2e9b77dedcf2094dd05a065cf64d81a75eaae5a068bbee`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch milliseconds: `2026-10-28T21:12:07.260+07:00 / 1793196727260`

## Objective

Replace broad MySQL insert-ignore behavior with explicit insert and duplicate-key-only handling so lazy state creation cannot silently discard unrelated failures.

## Mandatory boundaries

- Preserve lazy enabled=true/revision=0 creation, transaction locking and concurrent first-access safety.
- Ignore only `ER_DUP_ENTRY`; propagate every other database error to the existing safe 503 mapping.
- Do not change API, schema, ownership, retention or security logging contracts.
- Do not create or run tests or test cases.

## Required completion

Build/restart backend and repeat the bounded authenticated record/read/preference smoke flow, then capture timing and append audit telemetry.
