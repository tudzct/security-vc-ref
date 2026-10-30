# Bug-fixing Sub-prompt repair-004

## Run context

Use case: UC-14 Change Session Layout. Run: 100ms-uc14-20261030-01-r1.
Parent: docs/02-construction/coding-prompts/UC-14-security-coding-prompt.md
Category/trigger: flow/flow_review. Fingerprint: sidebar-preset-overrides-grid.
Source before: sha256:197fc3ec2e28ca102c0a9fdfa6700ef76db4a9d4d4c530b0acf8a6cef57c4b5e.
Timing: system_timestamp_delta; start 2026-10-30T20:29:42.989+07:00 / 1793366982989.
Requested model: gpt-6.1-sol/high/standard; effective snapshot/tokens unavailable from runner.

## Objective and evidence

Source review: SessionLayout selects the same native preset for SIDEBAR and EQUAL_PROMINENCE, and its inline display:block overrides the sidebar grid. Thus changing enum may preserve equal geometry. Exclude native equal presets for SIDEBAR and explicitly place first actual tile as main with remaining real tiles in a scrollable sidebar, retaining keyed media elements.

## Mandatory boundaries

Identify root cause, change only the evidenced defect, preserve schema/API/authorization/approved behavior and unrelated files. Do not weaken validation/lint/types or add dependencies. Source corrections only under finalsource. No tests/test cases.

## Required completion

Rerun the exposing permitted check; record after-evidence and source hash, dedicated end timestamp and duration; append one repair to canonical metrics without changing first_pass_security.
