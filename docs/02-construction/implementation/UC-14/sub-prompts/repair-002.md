# Bug-fixing Sub-prompt repair-002

## Run context

Use case: UC-14 Change Session Layout. Run: 100ms-uc14-20261030-01-r1.
Parent: docs/02-construction/coding-prompts/UC-14-security-coding-prompt.md
Category/trigger: technical/lint. Fingerprint: ESLint-layout-geometry-loss-of-precision.
Source before: sha256:b65335f4ae0699926c284ba22ee78a6b953a1cc3e5d4beae9a2e6ecf4982ba74.
Timing: system_timestamp_delta; start 2026-10-30T20:28:50.074+07:00 / 1793366930075.
Requested model: gpt-6.1-sol/high/standard; effective snapshot/tokens unavailable from runner.

## Objective and evidence

ESLint no-loss-of-precision flags four fractional geometry literals in layoutPresets.ts derived from XML double accumulation. Normalize geometry numbers to six decimal places, preserving subpixel placement without changing layout selection or validation.

## Mandatory boundaries

Identify root cause, change only the evidenced defect, preserve schema/API/authorization/approved behavior and unrelated files. Do not weaken validation/lint/types or add dependencies. Source corrections only under finalsource. No tests/test cases.

## Required completion

Rerun the exposing permitted check; record after-evidence and source hash, dedicated end timestamp and duration; append one repair to canonical metrics without changing first_pass_security.
