# Bug-fixing Sub-prompt — repair-001

## Run context

- Use case: `UC-004 - Add a new transaction`
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-004-security-coding-prompt.md`
- Repair iteration: `1`
- Repair ID and path: `repair-001 / docs/02-construction/implementation/UC-004/sub-prompts/repair-001.md`
- Category / trigger: `technical / lint`
- Requested model: `gpt-5.6-sol / low / standard`; effective model telemetry unavailable
- Error evidence: backend ESLint reports `@typescript-eslint/no-unsafe-assignment` and `@typescript-eslint/no-unsafe-member-access` at migration `readCount`, line 7, while decoding the untyped result of `queryRunner.query`.
- Error fingerprint: `eslint:1791310100000-migration:query-result-any-count-access`
- Requirement IDs: none; this is an execution-enabling technical repair.
- Source revision before repair: `sha256-source:75876812e79a3b77551123558054cf1bf2db77265dc5493a5ccea99a6b1b3996`
- Timing method: `system_timestamp_delta`
- Start: `2026-10-07T01:25:16.333+07:00 / 1791311116333`

## Objective

Safely narrow the unknown migration query result before reading `count`, eliminating only the two evidenced lint errors.

## Mandatory boundaries

- Change only the result-decoding logic in `1791310100000-add-transaction-creation-schema.ts`.
- Preserve the migration precondition, schema, public API, authorization, business rules and Prompt E controls.
- Do not add dependencies, features, tests or test cases.
- Rerun backend lint and backend build only.

## Required completion

Record the smallest correction, resulting source revision, lint/build evidence, end timestamp and repair telemetry in the canonical run JSON without changing `first_pass_security`.
