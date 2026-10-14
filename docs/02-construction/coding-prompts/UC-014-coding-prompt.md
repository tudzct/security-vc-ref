---
artifact_type: coding-prompt
status: Approved
approved_at: 2026-10-11T22:21:15.078+07:00
approval_source: Researcher approved the presented Draft prompt and schema in this chat.
uc_id: UC-014
uc_name: Create a New Goal
source_use_case: docs/01-inception/use-cases/uc-14-create-new-goal.md
experiment_configuration_artifact: docs/05-experiments/configurations/RQ3-SOL61-MEDIUM-20261011-UC014.json
experiment_configuration_checksum: sha256:aa4bb9009583e74e7b47d810c143e14452c657e532c50adb05762c56914ee463
generated_at: 2026-10-11T22:18:43.665+07:00
prompt_generation_timing_method: system_timestamp_delta
prompt_generation_started_at: 2026-10-11T22:18:43.665+07:00
prompt_generation_started_epoch_ms: 1791731923665
prompt_generation_ended_at: 2026-10-11T22:20:22.661+07:00
prompt_generation_ended_epoch_ms: 1791732022661
prompt_generation_duration_seconds: 98.996
figma_source: "Frozen dataset 2026-10-11-004; 110.1. Goals; node 416:6052"
figma_manifest_artifact: resource/figma-design-dataset/2026-10-11-004/manifest.json
figma_manifest_checksum: sha256:57aa0f8d1851e90d20e9b03872650b2b96852d5616c1b31318ebd594134b3e08
google_sheets_source: not-applicable
schema_artifact: docs/02-construction/implementation/UC-014/schema.json
functional_decisions_artifact: docs/02-construction/implementation/UC-014/functional-ambiguities.json
ui_reconstruction_artifact: docs/02-construction/implementation/UC-014/ui-mapping-decision.md
generation_output_root: finalsource/
functional_tests_allowed: false
---

# UC-014 Coding Prompt — Create a New Goal

## Generation boundaries

Implement the immutable TechnicalReport-derived UC-014 with the current project conventions under `finalsource/fe` and `finalsource/be`. Use React 18, TypeScript, Vite 8, Tailwind 3, React Router 7 and Axios on FE; NestJS 11, TypeORM 0.3, MySQL, class-validator and Swagger on BE. Preserve existing goal overview behavior and component/page/service separation. Do not create or run functional tests or test cases. Capture telemetry and final source hash through the parent workflow; runtime gates require Docker Compose v2.

Source generation requires approval of this prompt and the referenced schema proposal, then activation of exactly one configured run. The schema proposal reuses existing goals storage and adds no migration. Do not infer approval from this Draft. The approved date-message decision is recorded downstream; do not edit the UC. Other Draft choices for researcher approval: HTTP 201 on success, existing DECIMAL(19,4) representation and Saving category normalization to null.

## Prompt A: Backend API

Build `POST /api/v1/goals` in `GoalsController`, with business logic in `GoalsService`. Use the existing `JwtAuthGuard` and extract `user_id` from the access_token as required by the UC. Extend the current goals module, DTO and Swagger documentation; retain the existing GET overview.

Request header: `Authorization: Bearer <access_token>`. Request body:

```json
{"goal_type":"Saving","category_id":null,"start_date":"2025-05-01","end_date":"2025-12-31","target_amount":80000000}
```

Support wire values Saving and Expense. Validate target_amount > 0, selected valid calendar dates with end_date strictly after start_date, and a non-null valid category for Expense. Reuse existing user-owned category lookup semantics and storage; do not add a category endpoint. Saving uses category_id null. Persist Goal with the user ID obtained from the token and return the saved ID. Use existing DECIMAL(19,4), preserving calendar DATE values without timezone shifts; reject amounts outside its representation rather than silently truncating. Add no uniqueness rule, goal replacement, overlap restriction or additional workflow.

Domain success response from UC: `{"message":"Goal created successfully","goal_id":9}`. Normalize via the global interceptor to:

```json
{"success":true,"message":"Goal created successfully","data":{"goal_id":9}}
```

Use the existing handler response-message metadata so the interceptor preserves the message. Proposed success HTTP status: 201 (pending prompt/schema approval). Do not bypass the interceptor.

Invalid input: HTTP 400. For invalid date order, use the researcher-approved message `End date must be after start date.`; missing Expense category uses `Please select an expense category.`. On a system failure use HTTP 500 and `Cannot add Goals right now. Try again.`. The global filter supplies `{ success: false, statusCode, message, timestamp, path }`. Preserve useful field validation feedback within the existing message contract; introduce no different error envelope.

## Prompt B: Frontend UI

Implement `CreateGoalModal` with React TypeScript and Tailwind CSS, integrated into the existing Goals page. Reconstruct the entire frozen visual target from dataset `2026-10-11-004`, frame `110.1. Goals`, node `416:6052`, manifest checksum `sha256:57aa0f8d1851e90d20e9b03872650b2b96852d5616c1b31318ebd594134b3e08`. Use only the validated local snapshot at `resource/figma-design-dataset/2026-10-11-004/nodes/416-6052/`; no live Figma retrieval is needed.

The raster artwork is reference evidence, not full-screen application UI. Reconstruct sidebar/header, underlying Goals cards/chart, overlay and modal as components. Follow `docs/02-construction/implementation/UC-014/ui-mapping-decision.md` for the UC-required visual inferences. Preserve visible design details; Figma-only controls remain visual-only without new navigation or APIs. Retain the reference Present Amounts field as visual-only, outside request state/payload.

Provide the Goals navigation entry and Add new goal trigger, including the current empty-state creation entry. Modal title: Add a new goal. Required controls: goal type with Overall Savings / Expense Limit, category shown for Expense, currency target amount, Start Date, End Date, Save and Cancel; close icon dismisses. Use captured field styling and teal action. Extend modal height minimally for fields absent in the image. Do not make Adjust controls perform goal creation or invent editing behavior.

The FE runtime gate must record 100% visible-node structural coverage and deterministic perceptual similarity >= 0.90, documenting UC-required inferred additions. Do not create or run tests.

## Prompt C: Frontend Logic and API Integration

Use state `goalType`, `categoryId`, `targetAmount`, `startDate`, `endDate`, `isLoading`, `error`, with field errors as needed. Map Overall Savings to Saving; Expense Limit (also called Spending Limit in UC) to Expense. Load category options through the existing authenticated `GET /api/v1/categories` API; render unavailable/loading feedback without inventing categories. Reuse Axios, auth context and typed API-service conventions.

In `handleSubmit`, validate the form, then POST to `/api/v1/goals` with `goal_type`, `category_id` (null for Saving), `target_amount`, `start_date`, `end_date`. The API client base prefix is `/api`, so use `/v1/goals` internally. Include the existing access token header. Read goal_id from `response.data.data.goal_id`; backend message remains Goal created successfully.

On success display the UC frontend toast `Setting successful goals.`, close the modal, then call the callback that refreshes the current goal list. Reuse GET overview and its current-month behavior; do not add an all-period list API or force future goals into a current-month list. On failure leave the form open with entered data so the application user can correct it. Cancel/close dismiss without a POST. Add no unrelated functionality.

## Prompt D: Validation and Error Handling

Before the API call require a positive target amount, both valid dates and end_date > start_date. Expense requires category selection; display `Please select an expense category.` under the field. Show other validation errors beneath the corresponding faulty field. Do not call the API on invalid client input; server validation remains authoritative.

When starting the request set isLoading true, disable Save, show a spinner and prevent duplicate submissions. Reset isLoading in finally. Wrap requests in try/catch. Display `error.response.data.message` when available, mapping recognized validation feedback to its field; otherwise display a form-level message. Fallback: `Could not create target at this time. Please try again later.`. Show backend HTTP 500 message without closing or clearing the form. Handle category retrieval failure through the same existing API feedback conventions. Preserve request data types and monetary precision; do not add unsupported validation or business rules.
