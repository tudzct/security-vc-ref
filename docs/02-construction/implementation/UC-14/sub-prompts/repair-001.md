# Bug-fixing Sub-prompt repair-001

## Run context

Use case: UC-14 Change Session Layout. Run: 100ms-uc14-20261030-01-r1.
Parent: docs/02-construction/coding-prompts/UC-14-security-coding-prompt.md
Category/trigger: technical/compile. Fingerprint: TS6133-unused-dots-selected-capture-props.
Source before: sha256:4c0db711e0695466ff4b8ffe957aae94504ab342daf851f8c861b2b66c4a68a6.
Timing: system_timestamp_delta; start 2026-10-30T20:27:21.009+07:00 / 1793366841010.
Requested model: gpt-6.1-sol/high/standard; effective snapshot/tokens unavailable from runner.

## Objective and evidence

First-pass Docker TypeScript build reports TS6133 dots/selected in PaginationDotGroup across seven LayoutSnapshot files; see docs/03-audit/UC-14/first-pass-build.json. Remove only unused destructured defaults; retain props contract and captured JSX.

## Mandatory boundaries

Identify root cause, change only the evidenced defect, preserve schema/API/authorization/approved behavior and unrelated files. Do not weaken validation/lint/types or add dependencies. Source corrections only under finalsource. No tests/test cases.

## Required completion

Rerun the exposing permitted check; record after-evidence and source hash, dedicated end timestamp and duration; append one repair to canonical metrics without changing first_pass_security.
