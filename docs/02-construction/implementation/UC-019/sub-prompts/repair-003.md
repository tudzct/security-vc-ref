# Bug-fixing Sub-prompt

## Run context

- Use case: `UC-019 - Submit a Support Request`
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-019-security-coding-prompt.md` (approved)
- Repair iteration: `3`
- Repair ID and sub-prompt path: `repair-003 / docs/02-construction/implementation/UC-019/sub-prompts/repair-003.md`
- Category / trigger: `FLOW / FLOW_REVIEW`
- Repair model requested/effective ID, snapshot, reasoning effort/mode: `gpt-5.6-luna / unknown / medium / standard`; effective telemetry unavailable.
- Error source: `FLOW REVIEW`
- Error evidence: In the live FAQ form, after a support request returned a recorded receipt, submitting an empty form displayed the local validation error but retained the prior reference. Approved Prompt C states a rejected or uncertain request must never show a receipt. In `SupportRequestForm.tsx`, the local-validation branch overwrites feedback but does not clear `reference`; only `send()` and `startDifferentRequest()` clear it.
- Error fingerprint: `uc019-stale-success-reference-remains-on-local-validation-rejection`
- Expected behavior / unmet requirement IDs: UC-019 approved Prompt C: preserve local field feedback and never show a receipt for a rejected or uncertain request.
- Source revision before repair: `sha256:e2ca28b2c90b45c0a842aa4750e092958c7a2be3f868aaa525efbe21c90fe922`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch milliseconds: `2026-12-04T16:56:06.165+07:00 / 1796378166166`

## Objective

Clear any previous reference when a new submit attempt begins, before client-side validation, so an invalid or rejected attempt cannot display the prior request's receipt. Preserve the current validation and request behavior otherwise.

## Mandatory boundaries

- Inspect the current implementation and identify the root cause before editing.
- Make the smallest coherent change necessary for this flow mismatch.
- MUST NOT change approved business rules, API contracts, database schema, authentication/authorization policy, public behavior beyond the approved UC-019 flow, architecture or unrelated UI.
- MUST NOT invent a new business rule, workflow, screen, endpoint, entity, dependency or security requirement.
- MUST NOT delete, bypass or weaken Prompt E controls or validation to hide the error.
- Generate source-code corrections only. Do not create or run tests or test cases.

## Required completion

Rebuild the Docker Compose frontend/backend, inspect that client validation hides an old receipt while showing field feedback, and record this repair's end timestamp before appending the audit.
