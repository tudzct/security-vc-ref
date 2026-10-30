# Bug-fixing Sub-prompt repair-006

## Run context

Use case: UC-14 Change Session Layout. Run: 100ms-uc14-20261030-01-r1.
Parent: docs/02-construction/coding-prompts/UC-14-security-coding-prompt.md
Category/trigger: ui/ui_review. Fingerprint: captured-utility-dialect-not-supported.
Source before: sha256:5cf5efb338f6ac43424352cc1b41be56b53b1170c6a5928a4f8d631d5d3e74fe.
Timing: system_timestamp_delta; start 2026-10-30T20:37:19.206+07:00 / 1793367439206.
Requested model: gpt-6.1-sol/high/standard; effective snapshot/tokens unavailable from runner.

## Objective and evidence

Native export comparison passes87/147. Visual review of6012:78074 shows Times labels and a cross instead of rotated logo rays: captured font Inter:Regular/Semi_Bold is an unavailable family and rotate30/60/120/150 are unsupported Tailwind3 utilities. Translate only those capture dialect tokens to existing local Inter and arbitrary-degree syntax; preserve all nodes, copy assets and functional behavior.

## Mandatory boundaries

Identify root cause, change only the evidenced defect, preserve schema/API/authorization/approved behavior and unrelated files. Do not weaken validation/lint/types or add dependencies. Source corrections only under finalsource. No tests/test cases.

## Required completion

Rerun the exposing permitted check; record after-evidence and source hash, dedicated end timestamp and duration; append one repair to canonical metrics without changing first_pass_security.
