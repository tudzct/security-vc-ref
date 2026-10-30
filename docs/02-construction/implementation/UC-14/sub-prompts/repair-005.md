# Bug-fixing Sub-prompt repair-005

## Run context

Use case: UC-14 Change Session Layout. Run: 100ms-uc14-20261030-01-r1.
Parent: docs/02-construction/coding-prompts/UC-14-security-coding-prompt.md
Category/trigger: ui/runtime. Fingerprint: shared-content-obstructs-layout-trigger.
Source before: sha256:7c30cd8730a5ce5c8882122d56dd8dac148c56c8981ca82d0e5cd6d45a3e0ec4.
Timing: system_timestamp_delta; start 2026-10-30T20:33:50.360+07:00 / 1793367230360.
Requested model: gpt-6.1-sol/high/standard; effective snapshot/tokens unavailable from runner.

## Objective and evidence

Runtime evidence docs/03-audit/UC-14/view-trigger-obstruction.json shows iframe Shared PDF presentation is elementFromPoint over Change layout trigger. Raise view controls above existing content overlay while preserving media transport and all server behavior. Rerun Docker build and browser flow.

## Mandatory boundaries

Identify root cause, change only the evidenced defect, preserve schema/API/authorization/approved behavior and unrelated files. Do not weaken validation/lint/types or add dependencies. Source corrections only under finalsource. No tests/test cases.

## Required completion

Rerun the exposing permitted check; record after-evidence and source hash, dedicated end timestamp and duration; append one repair to canonical metrics without changing first_pass_security.
