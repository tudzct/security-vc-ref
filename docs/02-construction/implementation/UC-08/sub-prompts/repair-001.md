# repair-001: Remove only unused destructured Figma-kit parameter bindings reported by TS6133, preserving public prop types, used values, JSX, styles and assets. The separately evidenced string tabIndex error is excluded.

## Run context
- UC-08 — View Session Participants; run 100ms-uc08-20261029-01-r1.
- Approved parent: docs/02-construction/coding-prompts/UC-08-security-coding-prompt.md.
- Category/trigger: technical/compile.
- Requested model: gpt-6.1-sol, high, standard; effective model/snapshot/tokens not exposed by desktop runner.
- Error evidence: docs/03-audit/UC-08/build/first-pass-build.log.
- Fingerprint: captured-kit-unused-destructured-parameters-TS6133.
- Source revision before: sha256:bee402561b9ef15cc7a177c3a01400d92a91a69340175f06e819b67c8a5079c1.
- Start: 2026-10-29T18:22:35.802+07:00 / 1793272955803.
- Timing: system_timestamp_delta.

## Objective
Remove only unused destructured Figma-kit parameter bindings reported by TS6133, preserving public prop types, used values, JSX, styles and assets. The separately evidenced string tabIndex error is excluded.

## Boundaries
Inspect the exact evidenced source and make the smallest correction for this fingerprint. Preserve approved behavior, authorization, ownership, API, schema, assets, unrelated changes and frozen first-pass scoring. Do not weaken compiler/security rules or add dependencies. Do not combine unrelated defects. No functional tests/test cases; rerun only the relevant permitted build/lint/runtime/visual check. Any distinct remaining defect requires a new repair ID.

## Evidence and completion
Retain before/after evidence under docs/03-audit/UC-08 and append dedicated end timestamp, model provenance, changed paths, outcome and re-assessment in the canonical current run.
