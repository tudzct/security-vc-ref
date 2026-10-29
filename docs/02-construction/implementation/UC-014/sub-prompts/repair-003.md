## Run context

- Use case: `UC-014 - Manage Browsing History`
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-014-security-coding-prompt.md` (Approved)
- Repair iteration: `3`
- Repair ID and sub-prompt path: `repair-003 / docs/02-construction/implementation/UC-014/sub-prompts/repair-003.md`
- Category / trigger: `TECHNICAL / RUNTIME`
- Repair model requested/effective ID, snapshot, reasoning effort/mode: `gpt-5.6-sol / unavailable / unavailable / medium / standard`
- Error source: `Docker backend migration startup`
- Error evidence: `MySQL rejected fk_account_browsing_history_states_customer because child customer_id ascii_bin is incompatible with existing customers.id collation.`
- Error fingerprint: `mysql-fk-incompatible-customer-id-collation-uc014`
- Expected behavior / unmet requirement IDs: `Approved UC-014 schema relationship and Prompt A persistence; no frozen SR directly repaired`
- Source revision before repair: `sha256:494317549c61362ff41648248432f92baa8d3673c85567d2054e107f9f14a5c6`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch milliseconds: `2026-10-28T21:05:24.099+07:00 / 1793196324099`
- Researcher decision: `Approved changing only the two child customer_id physical definitions to match customers.id.`

## Objective

Make both UC-014 customer foreign-key columns physically compatible with the existing `customers.id` definition while preserving ownership, cascade and all public behavior.

## Mandatory boundaries

- Change only `account_browsing_history_states.customer_id` and `account_browsing_history_entries.customer_id` from explicit ascii_bin to inherited/default `CHAR(36)` matching `customers.id`.
- Keep entry `id`, `product_id`, saved-name collation, constraints, indexes, API, authorization, and cascade semantics unchanged.
- Do not alter existing tables/data or run destructive rollback/reset commands.
- Do not create or run tests or test cases.

## Required completion

Build and restart the backend, verify migration completion, both approved table names, backend health and safe endpoint reachability; then capture end timing and append audit telemetry.
