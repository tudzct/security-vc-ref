# Bug-fixing Sub-prompt — repair-002

## Run context

- Use case: `UC-017 - Rate Delivered Order`
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-017-security-coding-prompt.md`
- Repair iteration: `2`
- Repair ID and sub-prompt path: `repair-002 / docs/02-construction/implementation/UC-017/sub-prompts/repair-002.md`
- Category / trigger: `technical / runtime`
- Repair model requested/effective ID, snapshot, reasoning effort/mode: `gpt-5.6-sol / unavailable / unavailable / medium / standard`
- Error source: `Docker backend migration startup`
- Error evidence: `ER_FK_INCOMPATIBLE_COLUMNS: order_reviews.order_id ascii/ascii_bin is incompatible with orders.id utf8mb4/utf8mb4_0900_ai_ci`
- Error fingerprint: `backend-migration-order-reviews-order-id-fk-collation`
- Expected behavior / unmet requirement IDs: `Approved UC-017 schema migration applies; no frozen SR is unmet`
- Source revision before repair: `sha256:1b0925cea3853be16168aa8eda30fe18716b72b4a5493516e9448668d14eff26`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch milliseconds: `2026-10-30T10:18:59.678+07:00 / 1793330339679`

## Objective

Make the new review UUID columns inherit the table's `utf8mb4/utf8mb4_0900_ai_ci` definition so `order_reviews.order_id` exactly matches the existing `orders.id` foreign-key target.

## Mandatory boundaries

- Change only charset/collation declarations on the new table's UUID columns.
- Preserve table/column names, uniqueness, checks, FK actions, rollback behavior, API, authorization, and UI.
- Do not reset or delete the database volume.
- Do not create or run tests or test cases.

## Required completion

Rebuild/recreate the backend through the approved Compose runtime, verify migration and health, record the resulting source hash, automatic end timestamp, evidence, and audit telemetry.
