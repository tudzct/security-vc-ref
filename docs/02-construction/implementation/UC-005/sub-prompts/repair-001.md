# Bug-fixing Sub-prompt: repair-001

## Run context

- UC: UC-005 — View list of bank accounts
- Run: RUN-UC005-001
- Parent: docs/02-construction/coding-prompts/UC-005-security-coding-prompt.md (Approved)
- Category / trigger: technical / lint
- Requested model: gpt-5.6-sol, low, standard (Sol Light)
- Effective model/snapshot/effort and tokens: unavailable from desktop runner telemetry; do not infer.
- Evidence: FE ESLint reports AccountListPage.tsx:240:47, no-irregular-whitespace.
- Fingerprint: eslint/no-irregular-whitespace/captured-U+200B
- Source before: sha256:5121ed14fce5832e848fa019c928d912442330f917c110876edf1abb71fff672
- Timing: system_timestamp_delta
- Automatic start: 2026-10-07T10:37:37.416+07:00 / 1791344257417
- Direct SR repair objective: none

## Objective and root cause

The frozen design includes an invisible U+200B paragraph in the Expenses menu. Its literal source character violates ESLint. Preserve the rendered paragraph and character by writing the text as an explicit JSX Unicode escape instead of a raw irregular character.

## Mandatory boundaries

Change only the evidenced source character in AccountListPage.tsx. Preserve the captured node/tree, all visible text, styles, behavior, API, schema and Prompt E. Do not suppress lint rules, create tests or refactor unrelated code.

## Required completion

Rerun FE ESLint and TypeScript compilation. Capture end timestamp after correction and these checks; append one technical repair record and recalculate/check canonical metrics. Preserve first_pass_security unchanged.
