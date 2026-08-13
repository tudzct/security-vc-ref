# Bug-fixing Sub-prompt Template

## Run context

- Use case: `[UC ID - NAME]`
- Parent coding prompt: `[PATH / REVISION]`
- Repair iteration: `[N]`
- Repair model requested/effective ID, snapshot, reasoning effort/mode: `[MODEL TELEMETRY]`
- Error source: `[BUILD / RUNTIME / MANUAL BUSINESS REVIEW / SECURITY REVIEW / UI REVIEW / FLOW REVIEW]`
- Error evidence: `[EXACT ERROR, OBSERVED BEHAVIOR, FILE/LINE OR SCREEN]`
- Expected behavior / unmet requirement IDs: `[AC / BR / SR IDs]`

## Objective

Fix only the evidenced error above and restore compliance with the referenced approved requirements.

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

Report root cause, files changed, precise correction, unresolved items and whether the referenced SR is now satisfied based on available code/configuration/lockfile/build/runtime/SCA evidence. Then invoke `$audit-generation-metrics` and record this repair's duration, tokens when available, security acceptance result, UI/flow impact and incremented security sub-prompt count.
