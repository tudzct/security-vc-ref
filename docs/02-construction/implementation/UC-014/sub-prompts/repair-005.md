## Run context

- Use case: `UC-014 - Manage Browsing History`
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-014-security-coding-prompt.md` (Approved)
- Repair iteration: `5`
- Repair ID and sub-prompt path: `repair-005 / docs/02-construction/implementation/UC-014/sub-prompts/repair-005.md`
- Category / trigger: `TECHNICAL / RUNTIME`
- Repair model requested/effective ID, snapshot, reasoning effort/mode: `gpt-5.6-sol / unavailable / unavailable / medium / standard`
- Error source: `bounded rollback diagnostic inside the Docker backend`
- Error evidence: `The record flow succeeds through state locking and entry save, then fails at stage overflow with TypeORM OffsetWithoutLimitNotSupportedError.`
- Error fingerprint: `typeorm-offset-without-limit-history-capacity`
- Expected behavior / unmet requirement IDs: `Prompt A daily capacity invariant; no frozen SR directly repaired`
- Source revision before repair: `sha256:27ca3fa5d0786350f7648b3e2955e5dab84b1dd98ac985863850563a0395b464`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch milliseconds: `2026-10-28T21:14:07.350+07:00 / 1793196847350`

## Objective

Remove the unsupported offset-without-limit query while preserving deterministic newest-first retention and the 200-entry per-account-per-day invariant.

## Mandatory boundaries

- Query at most the invariant's possible post-write size, retain the newest 200 rows by `lastViewedAt DESC, id DESC`, and delete only the overflow rows for the authenticated account.
- Preserve the existing transaction, state lock, one-row-per-product-per-day upsert, revision advancement and safe error mapping.
- Do not change API, schema, ownership, retention or security logging contracts.
- Do not create or run tests or test cases.

## Required completion

Build/restart the backend and repeat the bounded authenticated record/read/preference smoke flow, then capture timing and append audit telemetry.
