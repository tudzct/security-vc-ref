# Bug-fixing Sub-prompt repair-003

## Run context

Use case: UC-14 Change Session Layout. Run: 100ms-uc14-20261030-01-r1.
Parent: docs/02-construction/coding-prompts/UC-14-security-coding-prompt.md
Category/trigger: technical/lint. Fingerprint: react-hooks-epoch-cleanup-ref.
Source before: sha256:154aee103d08080e9558388981c80b25ce9d456f991ad6a9a6f1eb5af6d3a74b.
Timing: system_timestamp_delta; start 2026-10-30T20:29:26.540+07:00 / 1793366966541.
Requested model: gpt-6.1-sol/high/standard; effective snapshot/tokens unavailable from runner.

## Objective and evidence

ESLint exhaustive-deps warns that epoch.current is read-mutated during hook cleanup. Capture the effect epoch as a local ticket and invalidate with ticket+1; preserve cancellation and scope fencing.

## Mandatory boundaries

Identify root cause, change only the evidenced defect, preserve schema/API/authorization/approved behavior and unrelated files. Do not weaken validation/lint/types or add dependencies. Source corrections only under finalsource. No tests/test cases.

## Required completion

Rerun the exposing permitted check; record after-evidence and source hash, dedicated end timestamp and duration; append one repair to canonical metrics without changing first_pass_security.
