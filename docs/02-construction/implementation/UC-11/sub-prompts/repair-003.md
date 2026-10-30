# repair-003 — UC-11

## Run context

- Use case: UC-11 Share Presentation Content
- Parent: docs/02-construction/coding-prompts/UC-11-security-coding-prompt.md (Approved)
- Run: 100ms-uc11-20261029-01-r1
- Category / trigger: technical / runtime
- Requested model: gpt-6.1-sol / high / standard; effective model/snapshot unavailable from runner
- Evidence: docs/03-audit/UC-11/media-path-failure.json
- Error fingerprint: missing-mediamtx-share-path
- Affected SRs: No direct security scoring objective
- Before revision: sha256:3b3a20cc0233dae77e050eadf327b2bca8d5889bac286d589a3aeffc716273a9
- Automatic start: 2026-10-30T02:30:58.290+07:00 / 1793302258291
- Timing: system_timestamp_delta

## Objective

Register the exact approved share/source media path in MediaMTX; the current provider permits only stream-start paths and returns HTTP 400 for every share WHIP/WHEP request. Preserve backend authorization and existing stream paths.

## Mandatory boundaries

Fix only this evidenced defect. Preserve approved UC/API/schema/ownership/authorization, unrelated source and frozen dataset. No dependency or feature expansion. Do not weaken validation or security to hide errors. Do not create or run tests or test cases. Rerun the exposing non-test build/lint/runtime check and record its bounded evidence.

## Completion

Record source revision, changed files, dedicated end timestamp, outcome and audit append. Preserve immutable first_pass_security and count this invocation against the ten-repair cap.
