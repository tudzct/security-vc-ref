# repair-005 — UC-11

## Run context

- Use case: UC-11 Share Presentation Content
- Parent: docs/02-construction/coding-prompts/UC-11-security-coding-prompt.md (Approved)
- Run: 100ms-uc11-20261029-01-r1
- Category / trigger: ui / ui_review
- Requested model: gpt-6.1-sol / high / standard; effective model/snapshot unavailable from runner
- Evidence: docs/03-audit/UC-11/ui-comparison.json
- Error fingerprint: figma-font-family-translation
- Affected SRs: No direct security scoring objective
- Before revision: sha256:68829b383aedbeac953ece7ccfa59613d2b0f82bf57ef17da61857248fceb582
- Automatic start: 2026-10-30T02:39:48.638+07:00 / 1793302788639
- Timing: system_timestamp_delta

## Objective

Translate Figma Inter style-suffixed family names to installed Inter while preserving explicit weight, and normalize unsupported Tailwind numeric rotation classes in the newly reconstructed content snapshots. Source and screenshots show serif fallback and cross-shaped logo because literal Inter:Regular and rotate-30/120/150 are not valid installed families/utilities.

## Mandatory boundaries

Fix only this evidenced defect. Preserve approved UC/API/schema/ownership/authorization, unrelated source and frozen dataset. No dependency or feature expansion. Do not weaken validation or security to hide errors. Do not create or run tests or test cases. Rerun the exposing non-test build/lint/runtime check and record its bounded evidence.

## Completion

Record source revision, changed files, dedicated end timestamp, outcome and audit append. Preserve immutable first_pass_security and count this invocation against the ten-repair cap.
