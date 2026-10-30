# repair-010: Restore the captured 240px intrinsic child width only for Video Tile and Tile/01 parents without a declared width. The shared 100% aspect keeper creates a zero-width cyclic percentage on these 21 captured instances. Preserve explicit parent widths and all unrelated mobile/layout defects; do not combine them into this repair.

## Run context
- UC-08 — View Session Participants; run 100ms-uc08-20261029-01-r1.
- Approved parent: docs/02-construction/coding-prompts/UC-08-security-coding-prompt.md.
- Category/trigger: ui/ui_review.
- Requested model: gpt-6.1-sol, high, standard; effective model/snapshot/tokens not exposed by desktop runner.
- Error evidence: docs/03-audit/UC-08/intrinsic-width-diagnostic.json.
- Fingerprint: captured-intrinsic-tile-width-collapse.
- Source revision before: sha256:a3c8675f087408827a4d51547057d86331ed19cf529355163fa1c2e71f36399c.
- Start: 2026-10-29T18:57:16.103+07:00 / 1793275036104.
- Timing: system_timestamp_delta.

## Objective
Restore the captured 240px intrinsic child width only for Video Tile and Tile/01 parents without a declared width. The shared 100% aspect keeper creates a zero-width cyclic percentage on these 21 captured instances. Preserve explicit parent widths and all unrelated mobile/layout defects; do not combine them into this repair.

## Boundaries
Inspect the exact evidenced source and make the smallest correction for this fingerprint. Preserve approved behavior, authorization, ownership, API, schema, assets, unrelated changes and frozen first-pass scoring. Do not weaken compiler/security rules or add dependencies. Do not combine unrelated defects. No functional tests/test cases; rerun only the relevant permitted build/lint/runtime/visual check. Any distinct remaining defect requires a new repair ID.

## Evidence and completion
Retain before/after evidence under docs/03-audit/UC-08 and append dedicated end timestamp, model provenance, changed paths, outcome and re-assessment in the canonical current run.
