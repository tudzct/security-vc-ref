# repair-001: Log all rejected session requests with safe bounded metadata at the centralized filter, including DTO validation and business-limit bypass attempts.

- UC/run: UC-02 / 100ms-uc02-restart-20261028-01-r1
- Parent: docs/02-construction/coding-prompts/UC-02-security-coding-prompt.md
- Category/trigger: security/security_review
- Error fingerprint: session-rejection-audit-incomplete
- Evidence: First-pass SR-UC-02-A09-03: global validation and capacity/duplicate rejection paths lack complete security event logging; inspect http-exception.filter.ts and sessions.service.ts.
- Requirement IDs: SR-UC-02-A09-03
- Source before: sha256:6bf078b4210504ac6238d16ce7be6669ab8a4f24b09fde40bc0175a2ebd8c129
- Model: gpt-6.1-sol / medium / standard; effective model/snapshot/tokens unavailable from this tool interface.
- Automatic start: 2026-10-28T03:03:07.162+07:00 / 1793131387163
- Timing method: system_timestamp_delta

## Objective

Log all rejected session requests with safe bounded metadata at the centralized filter, including DTO validation and business-limit bypass attempts.

## Boundaries

Fix only this evidenced defect under finalsource/. Preserve approved UC/API/schema/authorization, current SR list, initial first-pass source/audit and unrelated researcher changes. No new dependencies, unrelated refactors, functional tests or test cases. Re-run only the exposing permitted check and the smallest relevant non-test checks. Record completion and dedicated end timestamp before appending the repair audit. If a decision changes the approved contract, stop for the researcher.
