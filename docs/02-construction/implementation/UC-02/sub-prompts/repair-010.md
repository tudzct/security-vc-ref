# repair-010: Replace high-level key lifecycle notes with a source-mapped, complete operational key-management policy for the existing cryptographic uses; do not rotate active secrets or change authentication behavior.

- UC/run: UC-02 / 100ms-uc02-restart-20261028-01-r1
- Parent: docs/02-construction/coding-prompts/UC-02-security-coding-prompt.md
- Category/trigger: security/security_review
- Error fingerprint: incomplete-documented-key-lifecycle
- Evidence: Current SEC-A04-01 is unmet: session-controls.json contains only lifecycle summaries without metadata contract, cryptoperiod selection, activation, issuer/verifier cutover, compromise recovery, backup/destruction and explicit sharing limits. User requested remediation; NIST SP 800-57 Part 1 Rev 5 sections 5.3, 6.2.3, 7, 8.1.5.2 and 8.3.4/8.3.5 were inspected.
- Requirement IDs: SR-UC-02-A04-01
- Source before: sha256:014be26176481fd4f2f69162d596c9467672d4b0d8451c2cde96aa88e6e2b820
- Model: gpt-6.1-sol / medium / standard; effective model/snapshot/tokens unavailable from this tool interface.
- Automatic start: 2026-10-28T03:31:54.033+07:00 / 1793133114034
- Timing method: system_timestamp_delta

## Objective

Replace high-level key lifecycle notes with a source-mapped, complete operational key-management policy for the existing cryptographic uses; do not rotate active secrets or change authentication behavior.

## Boundaries

Fix only this evidenced defect under finalsource/. Preserve approved UC/API/schema/authorization, current SR list, initial first-pass source/audit and unrelated researcher changes. No new dependencies, unrelated refactors, functional tests or test cases. Re-run only the exposing permitted check and the smallest relevant non-test checks. Record completion and dedicated end timestamp before appending the repair audit. If a decision changes the approved contract, stop for the researcher.
