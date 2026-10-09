# UC-009 Bug-fixing Sub-prompt — repair-001

## Run context

- Use case: `UC-009 - View bank account details`
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-009-security-coding-prompt.md` (Approved)
- Repair iteration: `1`
- Repair ID/path: `repair-001` / `docs/02-construction/implementation/UC-009/sub-prompts/repair-001.md`
- Category/trigger: `security` / `security_review`
- Requested repair model: `gpt-5.6-sol`, low reasoning, standard mode; effective telemetry unavailable from the local runner
- Error source: first-pass source security review
- Error evidence: `finalsource/fe/src/api/accounts.ts#getAccountDetails` returns `response.data.data` directly. The Axios generic is erased at runtime, so API JSON crosses the browser trust boundary without field/type allowlisting or construction of a fresh safe object.
- Error fingerprint: `UC009-CWE502-unvalidated-account-detail-json`
- Unmet requirement: `SR-UC-009-A08-03` / `SEC-A08-03` / `CWE-502`
- Source revision before repair: `sha256:07c8174f93d8c7798bbdaf78f3f9275d47c416adad4c0c1c601c3f79d9ddad07`
- Timing method: `system_timestamp_delta`
- Automatic start: `2026-10-09T14:17:11.293+07:00` / `1791530231294`

## Objective

Repair only the evidenced deserialization boundary. Validate the account-detail response at runtime and populate a fresh `AccountDetail` object containing only the approved fields before returning it to React.

## Mandatory boundaries

- Make the smallest coherent change in `finalsource/fe/src/api/accounts.ts`.
- Preserve the approved endpoint, envelope, masked last-four account number, signed transaction amount, at-most-five transaction list, and all UI behavior.
- Add no dependency, screen, endpoint, schema change, persistence, test or test case.
- Reject malformed data so existing generic safe frontend error handling is used; do not coerce arbitrary values or expose response bodies in errors/logs.
- Do not change the immutable first-pass audit snapshot or any unrelated source.

## Required completion

Record the new source revision, inspect the runtime parser and its call site as after-evidence, capture the dedicated end timestamp, then update only the current `security` assessment and append this repair through `audit-generation-metrics`.
