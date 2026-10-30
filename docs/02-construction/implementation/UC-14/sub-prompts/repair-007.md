# Bug-fixing Sub-prompt repair-007

## Run context

Use case: UC-14 Change Session Layout. Run: 100ms-uc14-20261030-01-r1.
Parent: docs/02-construction/coding-prompts/UC-14-security-coding-prompt.md
Category/trigger: ui/ui_review. Fingerprint: captured-aspect-keepers-displace-native-tiles.
Source before: sha256:f7182466249c8b0d411dff00837de9215e1f911b1b6bb33bf66f655ca9281016.
Timing: system_timestamp_delta; start 2026-10-30T20:38:50.576+07:00 / 1793367530576.
Requested model: gpt-6.1-sol/high/standard; effective snapshot/tokens unavailable from runner.

## Objective and evidence

Native frame6012:78074 renders240px aspect keepers instead of XML192.25px tile rectangles, shifting rows and bottom controls; desktop multirow frames show the same intrinsic-size defect. Apply exact frozen collection metadata bounds to captured frame nodes in reference reconstruction, preserving component tree/assets. Use absolute coordinates bound to each local frame; do not embed screenshot/export imagery. Rebuild and compare affected frames.

## Mandatory boundaries

Identify root cause, change only the evidenced defect, preserve schema/API/authorization/approved behavior and unrelated files. Do not weaken validation/lint/types or add dependencies. Source corrections only under finalsource. No tests/test cases.

## Required completion

Rerun the exposing permitted check; record after-evidence and source hash, dedicated end timestamp and duration; append one repair to canonical metrics without changing first_pass_security.
