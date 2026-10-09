# UC-010 bug-fixing sub-prompt — repair-001

## Run context

- Parent: `docs/02-construction/coding-prompts/UC-010-security-coding-prompt.md`
- Category / trigger: technical / lint
- Model: requested `gpt-5.6-sol`, low, standard; effective telemetry unavailable
- Evidence: ESLint reports `expenses.controller.ts:27:58 '_query' is defined but never used` (`@typescript-eslint/no-unused-vars`).
- Fingerprint: `be-eslint-expenses-controller-unused-query`
- Requirement IDs: none; preserve validated compatibility query binding and authoritative JWT ownership.
- Source revision before: `sha256:9ed99abe024d91a1d5a5d2c598752278d02491ee7ef1580322e7defa95ad770e`
- Start: `2026-10-09T16:38:23.882+07:00` / `1791538703883`

## Objective

Make the validated compatibility query parameter explicitly consumed without passing it into authorization or persistence logic. Change no API, schema, ownership rule, or unrelated source. Rerun only backend lint. Do not create or run tests.
