# Bug-fixing Sub-prompt Template

## Run context

- Use case: `UC-013 - Manage Saved Billing and Shipping Addresses`
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-013-security-coding-prompt.md (approved)`
- Repair iteration: `1`
- Repair ID and sub-prompt path: `repair-001 / docs/02-construction/implementation/UC-013/sub-prompts/repair-001.md`
- Category / trigger: `TECHNICAL / COMPILE`
- Repair model requested/effective ID, snapshot, reasoning effort/mode: `requested gpt-5.6-luna, medium, standard; effective model/snapshot not exposed`
- Error source: `COMPILE`
- Error evidence: `Docker frontend build reported TS6133: src/pages/account/SavedAddressForms.tsx(14,7): copyDraft is declared but its value is never read.`
- Error fingerprint: `typescript-ts6133-unused-copyDraft`
- Expected behavior / unmet requirement IDs: `No direct SR objective; restore strict TypeScript build.`
- Source revision before repair: `sha256:9d7c031ecca7c6f83b393c3f842316417f04dcae04eef92cb0b710c9188336db`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch milliseconds: `2026-12-04T09:11:19.244+07:00 / 1796350279244`

## Objective

Fix only the evidenced unused declaration. Remove the unused copyDraft helper; preserve all behavior, API, schema and security controls. Rebuild the frontend image with the project Compose configuration and record the result. Do not fix any other error in this repair.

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
