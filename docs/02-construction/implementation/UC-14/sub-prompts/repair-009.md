# Bug-fixing Sub-prompt repair-009

## Run context

Use case: UC-14 Change Session Layout. Run: 100ms-uc14-20261030-01-r1.
Parent: docs/02-construction/coding-prompts/UC-14-security-coding-prompt.md
Category/trigger: ui/ui_review. Fingerprint: captured-header-literal-and-linebreak-fidelity.
Source before: sha256:bc0139725b2b6f759bd8e699073b9db55d96acde55f618fdfbbb44aa4d5dd918.
Timing: system_timestamp_delta; start 2026-10-30T20:54:07.791+07:00 / 1793368447791.
Requested model: gpt-6.1-sol/high/standard; effective snapshot/tokens unavailable from runner.

## Objective and evidence

Native comparison shows13 remaining header discrepancies: ASCII -> in captured JSX differs from Unicode right arrow in export; header6066:113055 collapses explicit paragraph newlines. Replace the exact header arrows and retain its description line breaks as template-literal/pre-line text. Preserve fonts, other copy, all nodes and behavior.

## Mandatory boundaries

Identify root cause, change only the evidenced defect, preserve schema/API/authorization/approved behavior and unrelated files. Do not weaken validation/lint/types or add dependencies. Source corrections only under finalsource. No tests/test cases.

## Required completion

Rerun the exposing permitted check; record after-evidence and source hash, dedicated end timestamp and duration; append one repair to canonical metrics without changing first_pass_security.
