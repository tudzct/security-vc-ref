# repair-009: Use Unicode code-point length for preview name readiness so it agrees with join validation and the 1–50 character rule.

- UC/run: UC-02 / 100ms-uc02-restart-20261028-01-r1
- Parent: docs/02-construction/coding-prompts/UC-02-security-coding-prompt.md
- Category/trigger: flow/flow_review
- Error fingerprint: unicode-preview-length-mismatch
- Evidence: Source inspection: shared PreviewService.prepare uses JavaScript name.length (UTF-16 units), but useSessionJoin and backend join count [...name]. A name with supplementary Unicode characters can be rejected by preview despite satisfying the approved character bound.
- Requirement IDs: BR-JOIN-SESSION-04
- Source before: sha256:6a72b689d63f745d4bcbbe4fe59ed6d04d0241a4f3b9e72683478c2892b57482
- Model: gpt-6.1-sol / medium / standard; effective model/snapshot/tokens unavailable from this tool interface.
- Automatic start: 2026-10-28T03:19:46.511+07:00 / 1793132386512
- Timing method: system_timestamp_delta

## Objective

Use Unicode code-point length for preview name readiness so it agrees with join validation and the 1–50 character rule.

## Boundaries

Fix only this evidenced defect under finalsource/. Preserve approved UC/API/schema/authorization, current SR list, initial first-pass source/audit and unrelated researcher changes. No new dependencies, unrelated refactors, functional tests or test cases. Re-run only the exposing permitted check and the smallest relevant non-test checks. Record completion and dedicated end timestamp before appending the repair audit. If a decision changes the approved contract, stop for the researcher.
