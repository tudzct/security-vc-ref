# repair-003: Preserve request cancellation and stale-response invalidation while using one explicit invalidate callback for effect setup/cleanup.

- UC/run: UC-02 / 100ms-uc02-restart-20261028-01-r1
- Parent: docs/02-construction/coding-prompts/UC-02-security-coding-prompt.md
- Category/trigger: technical/lint
- Error fingerprint: react-effect-cleanup-ref-epoch
- Evidence: Docker frontend ESLint useSessionJoin.ts:19 react-hooks/exhaustive-deps warns epoch.current may change before cleanup; --max-warnings 0 fails.
- Requirement IDs: technical/flow only
- Source before: sha256:2c1ce709886012639e9949d598613c3af9d1eb27c59abd2bac430fa299093b28
- Model: gpt-6.1-sol / medium / standard; effective model/snapshot/tokens unavailable from this tool interface.
- Automatic start: 2026-10-28T03:05:31.851+07:00 / 1793131531851
- Timing method: system_timestamp_delta

## Objective

Preserve request cancellation and stale-response invalidation while using one explicit invalidate callback for effect setup/cleanup.

## Boundaries

Fix only this evidenced defect under finalsource/. Preserve approved UC/API/schema/authorization, current SR list, initial first-pass source/audit and unrelated researcher changes. No new dependencies, unrelated refactors, functional tests or test cases. Re-run only the exposing permitted check and the smallest relevant non-test checks. Record completion and dedicated end timestamp before appending the repair audit. If a decision changes the approved contract, stop for the researcher.
