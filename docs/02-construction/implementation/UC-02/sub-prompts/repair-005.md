# repair-005: Connect the existing in-memory session-access installer to a documented host CustomEvent boundary at application startup without persisting or printing credentials.

- UC/run: UC-02 / 100ms-uc02-restart-20261028-01-r1
- Parent: docs/02-construction/coding-prompts/UC-02-security-coding-prompt.md
- Category/trigger: flow/flow_review
- Error fingerprint: provisioning-installer-unreachable
- Evidence: Source review: installSessionAccess is exported only in sessionAccess.ts and never invoked by application entry; the production page cannot receive the externally provisioned session context, so its Join success journey is unreachable.
- Requirement IDs: BR-JOIN-SESSION-01, POST-1
- Source before: sha256:aa96e4c8f295bb65bd9f244ca0021db2c2403ebbbb086dd975e3b70595aee84e
- Model: gpt-6.1-sol / medium / standard; effective model/snapshot/tokens unavailable from this tool interface.
- Automatic start: 2026-10-28T03:10:37.501+07:00 / 1793131837502
- Timing method: system_timestamp_delta

## Objective

Connect the existing in-memory session-access installer to a documented host CustomEvent boundary at application startup without persisting or printing credentials.

## Boundaries

Fix only this evidenced defect under finalsource/. Preserve approved UC/API/schema/authorization, current SR list, initial first-pass source/audit and unrelated researcher changes. No new dependencies, unrelated refactors, functional tests or test cases. Re-run only the exposing permitted check and the smallest relevant non-test checks. Record completion and dedicated end timestamp before appending the repair audit. If a decision changes the approved contract, stop for the researcher.
