# Bug-fixing Sub-prompt

## Run context

- Use case: UC-003 - Recover Password
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-003-security-coding-prompt.md`
- Repair iteration: 5
- Repair ID and sub-prompt path: `repair-005 / docs/02-construction/implementation/UC-003/sub-prompts/repair-005.md`
- Category / trigger: FLOW / FLOW_REVIEW
- Repair model requested/effective ID, snapshot, reasoning effort/mode: requested `gpt-5.6-luna`, medium, standard; effective telemetry unavailable
- Error source: FLOW REVIEW
- Error evidence: UC-03 E.5 at `docs/01-inception/use-cases/uc-03-recover-password.md:96` requires HTTP 503 `RECOVERY_SERVICE_UNAVAILABLE` when the recovery request-acceptance service is generally unavailable. In `PasswordRecoveryService.requestRecovery`, a transaction failure sets `prepared=null`; execution then returns generic HTTP 202 as if accepted.
- Error fingerprint: `uc003-recovery-persistence-failure-returned-202`
- Expected behavior / unmet requirement IDs: UC-03 E.5 request-acceptance outage handling.
- Source revision before repair: `sha256:af0eb4a5bd7323a7933a81af802eb44ab7c2e416d08b846732f6b209bdf2900c`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch milliseconds: `2026-12-02T13:00:59.536+07:00` / `1796191259536`

## Objective

Return the approved generic 503 response when durable recovery-request acceptance fails. Keep the response independent of account eligibility and delivery outcome.

## Mandatory boundaries

- Inspect the current implementation and identify the root cause before editing.
- Make the smallest coherent change necessary for this error.
- Do not change approved business rules, API contracts, schema, authentication/authorization policy or public behavior.
- Do not add features, dependencies, endpoints, entities or requirements.
- Do not delete, bypass or weaken Prompt E controls or validation.
- Do not create or run tests or test cases.

## Required completion

Report the root cause, changed file, correction, resulting source revision, unresolved items and permitted build/runtime evidence. Capture this repair's automatic end timestamp before appending the audit record.
