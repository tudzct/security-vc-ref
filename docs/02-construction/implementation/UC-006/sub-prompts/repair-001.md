# Bug-fixing Sub-prompt

## Run context

- Use case: `UC-006 - Add a new bank account`
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-006-security-coding-prompt.md`
- Repair iteration: `1`
- Repair ID and sub-prompt path: `repair-001 / docs/02-construction/implementation/UC-006/sub-prompts/repair-001.md`
- Category / trigger: `flow / flow_review`
- Repair model: requested `gpt-5.6-sol`, low, standard; effective telemetry unavailable
- Error evidence: `AccountsController.create` has no `ResponseMessage` metadata, while the global response interceptor falls back to `Request completed successfully`.
- Error fingerprint: `UC006-FLOW-SUCCESS-MESSAGE-METADATA-MISSING`
- Expected behavior: Successful creation must preserve the UC message `Account created successfully` in the normalized envelope.
- Source revision before repair: `sha256:c1bd1b6712150daf954e87619d5fab847efd617391453aee8c8bc71ae39dbf48`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start: `2026-10-07T11:48:36.785+07:00 / 1791348516785`

## Objective

Attach the existing response-message decorator to only the UC6 creation handler so the global interceptor emits the approved success message.

## Mandatory boundaries

- Make the smallest controller-only correction.
- Preserve the endpoint, status, payload, schema, authorization, validation, persistence, security controls and all unrelated behavior.
- Add no dependency, feature, endpoint, test or test case.

## Required completion

Run the backend build and lint checks, capture the resulting source revision and repair end timestamp, then append repair telemetry to the canonical audit without changing frozen first-pass security.
