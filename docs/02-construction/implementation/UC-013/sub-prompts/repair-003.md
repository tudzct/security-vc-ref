# Bug-fixing Sub-prompt Template

## Run context

- Use case: `UC-013 - Manage Saved Billing and Shipping Addresses`
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-013-security-coding-prompt.md (approved)`
- Repair iteration: `3`
- Repair ID and sub-prompt path: `repair-003 / docs/02-construction/implementation/UC-013/sub-prompts/repair-003.md`
- Category / trigger: `UI / UI_REVIEW`
- Repair model requested/effective ID, snapshot, reasoning effort/mode: `requested gpt-5.6-luna, medium, standard; effective model/snapshot not exposed`
- Error source: `UI REVIEW`
- Error evidence: `The first-saved-address state has revision 0/address null and an untouched blank draft, but sameAddress compares the draft object with null and returns false. The UI consequently shows “Unsaved changes will be lost” and required-field feedback on pristine empty forms. UC-13 A.1 requires an empty form with the no-saved-address message; A.2 reserves the warning for unsaved edits.`
- Error fingerprint: `empty-address-slot-marked-dirty`
- Expected behavior / unmet requirement IDs: `UC-13 Alternative flows A.1 and A.2; no direct Prompt E SR objective.`
- Source revision before repair: `sha256:9dafa678aefde89b89c955ce8a4c1da2e579168ce7fa7cd9fb476ce51e21027e`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch milliseconds: `2026-12-04T09:26:41.260+07:00 / 1796351201261`

## Objective

Make a null saved slot compare equal only to a completely blank normalized draft (empty strings and null optional company). This keeps untouched empty slots pristine while any actual edit remains dirty. Do not change validation or save behavior. Rebuild frontend with Docker and inspect the empty slot states.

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
