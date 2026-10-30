# Bug-fixing Sub-prompt repair-008

## Run context

Use case: UC-14 Change Session Layout. Run: 100ms-uc14-20261030-01-r1.
Parent: docs/02-construction/coding-prompts/UC-14-security-coding-prompt.md
Category/trigger: ui/ui_review. Fingerprint: standalone-text-export-ink-bounds.
Source before: sha256:222b6c067f53b8f85987808d36a009f6b5dcf773ffab63afc7191d15a5ea4741.
Timing: system_timestamp_delta; start 2026-10-30T20:43:25.607+07:00 / 1793367805608.
Requested model: gpt-6.1-sol/high/standard; effective snapshot/tokens unavailable from runner.

## Objective and evidence

Twelve standalone Title exports contain tight glyph bounds (e.g.150x22) while layout metadata retains393x32. Inter28px Canvas ink metrics confirm glyph width150.301/ascent21.35/descent.302 for Pinned Tile. Preserve original text node/font/layout size but clip its reference specimen to the explicit native export bounds using actual font ink offset. No raster embedding, arbitrary screenshot resizing, business change or dataset mutation.

## Mandatory boundaries

Identify root cause, change only the evidenced defect, preserve schema/API/authorization/approved behavior and unrelated files. Do not weaken validation/lint/types or add dependencies. Source corrections only under finalsource. No tests/test cases.

## Required completion

Rerun the exposing permitted check; record after-evidence and source hash, dedicated end timestamp and duration; append one repair to canonical metrics without changing first_pass_security.
