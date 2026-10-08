---
artifact_type: coding-prompt
status: Draft | Approved
uc_id: <UC-ID>
uc_name: <Use case name>
source_use_case: docs/01-inception/use-cases/<use-case-file>.md
experiment_configuration_artifact: docs/05-experiments/configurations/<CONFIG-ID>.json
experiment_configuration_checksum: sha256:<checksum>
generated_at: <ISO-8601 timestamp>
prompt_generation_timing_method: system_timestamp_delta
prompt_generation_started_at: <automatic ISO-8601 timestamp with timezone>
prompt_generation_started_epoch_ms: <Unix epoch milliseconds>
prompt_generation_ended_at: <automatic ISO-8601 timestamp with timezone>
prompt_generation_ended_epoch_ms: <Unix epoch milliseconds>
prompt_generation_duration_seconds: <(ended_epoch_ms - started_epoch_ms) / 1000>
figma_source: <file/frame/node or not-applicable>
google_sheets_source: <spreadsheet/tab/range or not-applicable>
generation_output_root: finalsource/
functional_tests_allowed: false
---

# <UC-ID> Coding Prompt - <Use case name>

## Generation boundaries

Use the approved TechnicalReport-derived use case, project rules, database schema, connected-source provenance and existing source conventions. Generate source code only under `finalsource/`. Do not create or run functional tests or test cases. Preserve approved behavior, HTTP status, business fields and safe messages, do not add unrelated behavior, and capture generation/repair telemetry plus the final source hash through the parent workflow.

## Prompt A: Backend API

**Objective:** Build the API endpoint, business logic, validation, and server-side error handling.

Create the `[HTTP METHOD] [API PATH]` endpoint in `[BACKEND ENTRY POINT]`.

This endpoint MUST be `[PUBLIC / PROTECTED]`. If protected, use `[AUTHENTICATION MECHANISM EXPLICITLY REQUIRED BY THE UC OR EXISTING BASELINE]`.

**REQUEST FORMAT:**

`[REQUEST BODY / QUERY PARAMS / PATH PARAMS]`

Implement the main logic in `[BUSINESS LOGIC LOCATION]`.

Implement the backend flow for `[USE CASE / API ID]`. Follow existing architecture; do not add layers, dependencies, schema changes or unrelated behavior unless explicitly required.

**DOMAIN SUCCESS PAYLOAD FROM UC:** `[RAW UC SUCCESS OBJECT / PAYLOAD]`

**NORMALIZED HTTP SUCCESS RESPONSE:** `{ "success": true, "message": "[UC SAFE BUSINESS MESSAGE OR PROJECT DEFAULT]", "data": [DOMAIN PAYLOAD] }`

**ERROR HANDLING:** If `[ERROR CONDITION]`, throw `[ERROR TYPE / HTTP STATUS]` with the UC's safe message. Let the centralized filter produce `{ "success": false, "statusCode": [STATUS], "message": "[SAFE MESSAGE]", "timestamp": "...", "path": "..." }`. Do not bypass the global interceptor/filter to imitate a raw UC example.

Handle only ownership, transaction, concurrency, idempotency, date/timezone and monetary behavior already defined by the use case or existing approved baseline.

## Prompt B: Frontend UI

**Objective:** Build the UI for exactly one use case according to the specified Figma design.

- Use Case: `[USE CASE ID] - [USE CASE NAME]`
- Component: `[COMPONENT NAME]`
- Technologies: `[FRONTEND TECHNOLOGIES]`
- Target Figma frame/link: `[FIGMA FRAME NAME / LINK / SELECTION ID]`
- Frozen Figma dataset/node/checksum: `[DATASET ID / NODE ID / MANIFEST CHECKSUM]`
- Detailed UI mapping (only for inference/mismatch/reviewer request): `[path or N/A]`
- Required UI elements: `[UI ELEMENTS]`

Treat the frozen dataset as the complete visual contract. Autonomously reconstruct every visible node/group and preserve every UC flow checkpoint. UC-backed controls are functional; Figma-only controls remain visual-only without invented navigation/API. If a UC-required control is absent from the frame, add the smallest token-consistent visual inference and record it. Do not copy the full component tree into this prompt or silently omit design nodes. The FE skill must complete its runtime visual gate with 100% visible-node coverage and `>= 0.90` deterministic perceptual similarity. Do not create or run tests.

## Prompt C: Frontend Logic and API Integration

**Objective:** Connect the frontend component to the API and implement the successful flow.

Continue `[COMPONENT NAME]`; use `[STATE / FORM APPROACH]`; implement `[FUNCTION NAME]` calling `[HTTP METHOD] [API PATH]` through the existing API client.

- Request payload: `[REQUEST PAYLOAD]`
- Success response: consume the normalized envelope from Prompt A; read the UC domain payload from `response.data.data` (or the equivalent typed API-client result).
- Success actions, in order: `[SUCCESS ACTIONS / STATE / NAVIGATION]`

Implement no extra business behavior. Preserve applicable idempotency, date/timezone and monetary conventions already specified.

## Prompt D: Validation and Error Handling

**Objective:** Complete client validation, loading state and API error handling.

Refine `[FUNCTION NAME]` in `[COMPONENT NAME]`.

- Loading: disable `[CONTROLS]`, show `[INDICATOR]`, prevent duplicate submissions.
- API error: for `[STATUS / CONDITION]`, display `[SAFE MESSAGE]` at `[LOCATION]`.
- Client validation: enforce only client-applicable requirements explicitly defined by the use case or existing approved baseline; backend remains authoritative for server behavior.

Do not call the API on invalid client input. Do not add validation or behavior not supported by source requirements.
