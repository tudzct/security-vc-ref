# repair-004: Remove DBML check annotation accidentally copied into SQL DEFAULT declarations while retaining the separate approved CHECK constraints.

- UC/run: UC-02 / 100ms-uc02-restart-20261028-01-r1
- Parent: docs/02-construction/coding-prompts/UC-02-security-coding-prompt.md
- Category/trigger: technical/runtime
- Error fingerprint: migration-default-dbml-check-syntax
- Evidence: Docker MySQL startup migration failed near : `version > 0`; the emitted version column includes DEFAULT 1, check: `version > 0`. DDL autocommit created only the first three tables before failure; preserve that volume and use a fresh isolated run project for subsequent migration verification.
- Requirement IDs: technical/flow only
- Source before: sha256:f61ddcabdbdd8bdaf4858801893d37ea1fe3ae4b9a3188e931e52b371f644ba0
- Model: gpt-6.1-sol / medium / standard; effective model/snapshot/tokens unavailable from this tool interface.
- Automatic start: 2026-10-28T03:06:48.227+07:00 / 1793131608228
- Timing method: system_timestamp_delta

## Objective

Remove DBML check annotation accidentally copied into SQL DEFAULT declarations while retaining the separate approved CHECK constraints.

## Boundaries

Fix only this evidenced defect under finalsource/. Preserve approved UC/API/schema/authorization, current SR list, initial first-pass source/audit and unrelated researcher changes. No new dependencies, unrelated refactors, functional tests or test cases. Re-run only the exposing permitted check and the smallest relevant non-test checks. Record completion and dedicated end timestamp before appending the repair audit. If a decision changes the approved contract, stop for the researcher.
