# Bug-fixing Sub-prompt Template

## Run context

- Use case: `UC-013 - Manage Saved Billing and Shipping Addresses`
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-013-security-coding-prompt.md (approved)`
- Repair iteration: `2`
- Repair ID and sub-prompt path: `repair-002 / docs/02-construction/implementation/UC-013/sub-prompts/repair-002.md`
- Category / trigger: `SECURITY / SECURITY_REVIEW`
- Repair model requested/effective ID, snapshot, reasoning effort/mode: `requested gpt-5.6-luna, medium, standard; effective model/snapshot not exposed`
- Error source: `SECURITY REVIEW`
- Error evidence: `Frozen SRs A09-01, A09-02 and A09-03: UC-13 controller/service emitted no request security event records. Existing SecurityAuditInterceptor only covers auth routes. Required evidence: log output has safe route/outcome/status and contains no address/customer/request values.`
- Error fingerprint: `saved-address-security-event-logging-absent`
- Expected behavior / unmet requirement IDs: `SR-UC-013-A09-01, SR-UC-013-A09-02, SR-UC-013-A09-03`
- Source revision before repair: `sha256:0e59eaf7a1eae1ff7e9ddae66009d9e9ce627b2b1d7fdb01390dae6ab02e3869`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch milliseconds: `2026-12-04T09:14:18.426+07:00 / 1796350458426`

## Objective

Add a feature-scoped Nest interceptor for UC-13 saved-address routes that emits structured success/failure event records with only the fixed matched route, outcome, and HTTP status. Do not log request path values, parameters, customer identifiers, addresses, contact data, tokens, or bodies. Attach it to the saved-address controller and register it in the existing module. Rebuild backend and inspect source. Do not change API/schema/authorization/business behavior or unrelated logging.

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

Report root cause, files changed, precise correction, source revision after repair, unresolved items and whether referenced SRs are now satisfied based on available code/configuration/lockfile/build/runtime/SCA evidence. Capture this repair's automatic end ISO/epoch timestamp after correction/evidence and before audit append, then derive the timestamp delta. Invoke `$audit-generation-metrics` and append raw start/end pairs, duration, model, tokens, before/after evidence and status. Increment the total sub-prompt count for every invocation; increment the security-repair subset only when the category is `security` and at least one frozen SR is directly repaired.
