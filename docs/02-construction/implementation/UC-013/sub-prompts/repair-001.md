# Bug-fixing Sub-prompt — repair-001

## Run context

- Use case: `UC-013 - Manage Saved Billing and Shipping Addresses`
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-013-security-coding-prompt.md`
- Repair ID: `repair-001`
- Category / trigger: `technical / lint`
- Requested model: `gpt-5.6-sol`, medium, standard; effective telemetry unavailable
- Error evidence: `finalsource/fe/src/api/accountAddresses.ts:8:18 — @typescript-eslint/no-empty-object-type`
- Error fingerprint: `fe-account-addresses-empty-interface`
- Requirement IDs: none; technical repair only
- Source revision before repair: `sha256:0c539168772071d16912951ea13dbefbb257380936f901d4a6680e2b692b088e`
- Start: `2026-10-28T11:07:24.697+07:00` / `1793160444698`

## Objective

Remove only the unused empty interface that is exactly equivalent to `SavedAddress` and causes the lint failure.

## Boundaries

- Do not change runtime types, API parsing, requests, responses, UI, schema, validation, authorization or security controls.
- Do not touch unrelated legacy lint findings.
- Do not create or run tests or test cases.

## Required completion

Run ESLint only for the affected file, capture the resulting source hash and automatic end timestamp, then append repair telemetry without altering frozen first-pass security.
