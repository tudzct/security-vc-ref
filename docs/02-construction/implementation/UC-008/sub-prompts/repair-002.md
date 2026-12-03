# Bug-fixing Sub-prompt

## Run context

- Use case: UC-008 - Track Order
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-008-security-coding-prompt.md` (Approved)
- Repair iteration: 2
- Repair ID and sub-prompt path: `repair-002 / docs/02-construction/implementation/UC-008/sub-prompts/repair-002.md`
- Category / trigger: SECURITY / SECURITY_REVIEW
- Repair model requested/effective ID, snapshot, reasoning effort/mode: gpt-5.6-luna / effective telemetry unavailable / medium / standard
- Error source: Security review
- Error evidence: First-pass audit `docs/05-experiments/UC-008/UC-008-LUNA-MEDIUM-R1.json` records `SR-UC-008-A09-03` as `unmet`: `CheckoutService.trackOrder()` has security-relevant lookup successes and failures but no event logging.
- Error fingerprint: `uc008.security.cwe778.tracking-outcomes-unlogged`
- Expected behavior / unmet requirement IDs: Record the tracking lookup success and failure outcomes without logging user-controlled data; SR-UC-008-A09-03.
- Source revision before repair: `sha256:f4cfd67dbb9961c64975540d350288d69067ad42963282f857be49765c1b6f88`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch milliseconds: `2026-12-03T11:49:12.712+07:00 / 1796273352712`

## Objective

Add bounded structured logging for tracking lookup success and failure paths, using only fixed event labels and status/category values. Never log order number, billing email, cookie/token, request body, order data, SQL, or exception internals. Preserve the five-field client error envelope and current HTTP behavior.

## Mandatory boundaries

- Inspect the current implementation and identify the root cause before editing.
- Make the smallest coherent change necessary for this error.
- MUST NOT change approved business rules, API contracts, database schema, authentication/authorization policy, public behavior, architecture or unrelated UI unless the parent prompt explicitly requires it.
- MUST NOT invent a new business rule, workflow, screen, endpoint, entity, dependency or security requirement.
- MUST NOT delete, bypass or weaken Prompt E controls or validation to hide the error.
- Preserve already-correct functionality and unrelated user changes.
- If the repair requires a prohibited change or the evidence is insufficient, stop and report the required decision instead of guessing.
- Generate source-code corrections only. Do not create or run tests or test cases.

## Required completion

Report root cause, files changed, precise correction, source revision after repair, unresolved items and whether the success/failure event paths are now inspectable and sanitized. Capture the automatic end timestamp after correction and permitted evidence and before audit append.
