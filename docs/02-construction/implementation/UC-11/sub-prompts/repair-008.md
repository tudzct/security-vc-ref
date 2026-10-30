# repair-008 — UC-11

## Run context

- Use case: UC-11 Share Presentation Content
- Parent: docs/02-construction/coding-prompts/UC-11-security-coding-prompt.md (Approved)
- Run: 100ms-uc11-20261029-01-r1
- Category / trigger: flow / flow_review
- Requested model: gpt-6.1-sol / high / standard; effective model/snapshot unavailable from runner
- Evidence: docs/03-audit/UC-11/membership-cleanup-source-review.json
- Error fingerprint: stale-parent-membership-content
- Affected SRs: No direct security scoring objective
- Before revision: sha256:f0b57fdae2ffc84b4b2adb6b95eb7e744913f98d7d61f7ba10512d5ae6496f49
- Automatic start: 2026-10-30T02:47:09.271+07:00 / 1793303229271
- Timing: system_timestamp_delta

## Objective

Clear the supplied session representation when its parent polling receives a definitive authentication/membership rejection. This lets the scoped content component fail closed and release media instead of rendering a stale authorized share. Preserve transient error recovery and unrelated controls.

## Mandatory boundaries

Fix only this evidenced defect. Preserve approved UC/API/schema/ownership/authorization, unrelated source and frozen dataset. No dependency or feature expansion. Do not weaken validation or security to hide errors. Do not create or run tests or test cases. Rerun the exposing non-test build/lint/runtime check and record its bounded evidence.

## Completion

Record source revision, changed files, dedicated end timestamp, outcome and audit append. Preserve immutable first_pass_security and count this invocation against the ten-repair cap.
