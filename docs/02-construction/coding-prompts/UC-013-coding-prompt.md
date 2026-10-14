---
artifact_type: coding-prompt
status: Approved
approved_at: 2026-10-11T21:25:15.872735+07:00
approval_source: "Researcher message: approve; includes schema D1–D7"
uc_id: UC-013
uc_name: View the list of Goals
source_use_case: docs/01-inception/use-cases/uc-13-view-goals-list.md
experiment_configuration_artifact: docs/05-experiments/configurations/RQ3-SOL61-MEDIUM-20261011-UC013.json
experiment_configuration_checksum: sha256:584d2d2c6055d55bb607915ed77271435f68e6fa4d755c09c0a1a46ccdec3f3f
generated_at: 2026-10-11T21:20:28.508+07:00
prompt_generation_timing_method: system_timestamp_delta
prompt_generation_started_at: 2026-10-11T21:20:28.508+07:00
prompt_generation_started_epoch_ms: 1791728428509
prompt_generation_ended_at: 2026-10-11T21:22:45.096+07:00
prompt_generation_ended_epoch_ms: 1791728565096
prompt_generation_duration_seconds: 136.587
figma_source: "2026-10-11-003 / 110. Goals / 66:5829"
figma_manifest_artifact: resource/figma-design-dataset/2026-10-11-003/manifest.json
figma_manifest_checksum: sha256:0132afe7a3faa00a8544560e52fe33501583b33e17ab86eb2b59302fff371115
google_sheets_source: not-applicable
schema_artifact: docs/02-construction/implementation/UC-013/schema.json
generation_output_root: finalsource/
functional_tests_allowed: false
---

# UC-013 Coding Prompt — View the list of Goals

## Generation boundaries

Implement the immutable UC's viewing flow in the existing React 18 / TypeScript / Vite 8 / Tailwind CSS 3 frontend and NestJS 11 / TypeORM 0.3 / MySQL backend. Write application source only under `finalsource/`. Do not create or run functional tests or test cases. Preserve existing features and use the existing API client, JWT authentication, global response interceptor and error filter. Record generation/repair telemetry and final source hash through the parent workflow. Docker Compose v2 is required for runtime gates; a missing daemon or Compose v2 blocks execution.

This artifact and `docs/02-construction/implementation/UC-013/schema.json` were approved together by the researcher in this chat. The schema record proposes UTC month boundaries, goal validity by inclusive date overlap with the current month, and deterministic selection of the latest-starting saving goal if several overlap (largest ID breaks ties). It proposes returning every overlapping expense goal ordered by ID, `savingGoal: null` when absent, and numeric API monetary fields consistent with the UC. These functional/API decisions are approved as schema D1–D7.

Functional provenance: the complete Functional Use-Case Specification and its Backend, Frontend UI, Frontend Logic/API and Validation/Error-Handling Context sections in the immutable UC. No AC/BR identifiers occur in this input; do not invent them. The researcher explicitly selected the Frontend Validation empty-state wording in this conversation: "You haven't set any goals yet. Please create your first goal!" This resolves its discrepancy with Alternative Flow A.1; do not alter the UC.

## Prompt A: Backend API

Create a Goals feature module with `GoalsController` and `GoalsService`, following existing module/service/entity conventions. Expose `GET /api/v1/goals` (existing global prefix `/api`, controller path `v1/goals`), protected by the UC-required `JwtAuthGuard`. There is no body, query or path input. Read `Authorization: Bearer <access_token>` through existing authentication; extract the application user's ID from the validated JWT as existing controllers do.

Retrieve this user's savings and expense goals for the current month under the approved schema/date rules. The proposed month interval is UTC start-of-month inclusive to next-month exclusive; goal dates are inclusive calendar dates and a goal is relevant when it overlaps this interval. Compute `target_achieved = Total Income - Total Expenses` for transactions in that month belonging to this user via their accounts. Existing transaction `Revenue` represents income; `Expense` represents expenses. The UC specifies no transaction-status filter, so the proposal includes all statuses. Do not clamp a negative result, persist achieved amounts, or invent a historical summary API.

The domain payload is:

```json
{
  "savingGoal": {
    "goal_id": 1,
    "goal_type": "Saving",
    "target_amount": 60000000,
    "target_achieved": 10000000,
    "start_date": "2025-01-01",
    "end_date": "2025-12-31"
  },
  "expenseGoals": [
    { "goal_id": 2, "category": "Food", "target_amount": 3000000 },
    { "goal_id": 3, "category": "Transportation", "target_amount": 2000000 }
  ]
}
```

Preserve the HTTP 200 success status and all business fields. Let the global interceptor wrap the payload as `{ success: true, message: "Request completed successfully", data: <domain payload> }`, using the existing default because the UC supplies no success message. The proposed empty response is HTTP 200 with `{ savingGoal: null, expenseGoals: [] }` inside `data`. A missing saving goal with existing expense goals is a partial populated view, not the global empty state.

Invalid or expired tokens produce HTTP 401 through existing authentication. On database/query or processing failure throw `InternalServerErrorException("500 Internal Server Error. Try again.")`. The centralized filter renders `{ success: false, statusCode, message, timestamp, path }`; preserve UC status/message semantics and never bypass the interceptor/filter to recreate raw examples.

Create entities and a reviewable migration only from the Approved schema record. Keep `synchronize: false`; do not modify other UC schemas or add create/adjust goal endpoints in this viewing UC.

## Prompt B: Frontend UI

Implement `GoalsPage` at `/goals` with React TypeScript and Tailwind, reconstructing the exact frozen dataset `2026-10-11-003`, frame `110. Goals`, node `66:5829`, manifest checksum `sha256:0132afe7a3faa00a8544560e52fe33501583b33e17ab86eb2b59302fff371115`. Resolve through the repository dataset skill with this version; use the local snapshot at `resource/figma-design-dataset/2026-10-11-003/nodes/66-5829/`. No live Figma retrieval is needed.

The verified frame is 1440 × 1024 and its capture contains a single image-filled rectangle rather than editable nested controls. Use screenshot/export/assets as visual evidence to reconstruct semantic components. The full-screen raster must not replace the interactive application page. Record this visual inference in a downstream UI reconstruction record.

Reconstruct the entire visible frame: dark sidebar with brand, navigation and Goals selected, logout/profile area, top date/notification/search bar, Goals title, Savings Goal card with period selector, Target Achieved, This month Target, gauge/labels and Adjust Goal button, Saving Summary chart with selector and legend, and Expenses Goals by Category heading with category cards, icons, amounts and Adjust controls. Preserve typography, teal accents, shadows, spacing, hierarchy and background. Use actual API values for goal fields and render every returned expense goal. Do not invent extra returned goals just to reproduce example cards. Reference values in the screenshot are visual examples rather than live domain data.

The summary chart, selectors and other controls without behavior in UC-013 remain visual-only; do not invent fetches, date filters or adjustment modals. The UC requires an Adjust Goal affordance but does not define its destination/API; render it without introducing adjustment behavior. Existing approved navigation may be reused; do not add new routes for Figma-only controls. The empty state requires a create-goal affordance; its create flow is outside this UC, so label it clearly and render without inventing a target route or create API.

Place loading, friendly error and empty states with the frame's existing tokens and hierarchy; record these necessary visual inferences downstream. Complete the frontend runtime visual gate with 100% visible-node coverage and deterministic perceptual similarity target >= 0.90, alongside the complete UC flow. Retain referenced screenshots and evidence. Do not create or run tests.

## Prompt C: Frontend Logic and API Integration

Use the existing Axios API client and authentication state. Add typed goals response definitions and a goals service/hook with `fetchGoals`, `goalsData`, `isLoading` and `error`. On entry to `/goals` from navigation, call `GET /api/v1/goals` using the access token in the Authorization header. Do not send a request body or introduce month parameters.

On success consume the normalized response domain payload from `response.data.data` (or equivalent typed API-client unwrapping), set `goalsData`, clear the error and end loading. Show saving amount, achieved amount and dates from `savingGoal`, and category name/target amount from each expense goal. Monetary computation belongs to the backend. Use existing amount/date presentation conventions and do not claim a currency absent from the domain contract.

Preserve the sequence: logged-in application user → Goals navigation → API fetch → current-month goal retrieval/calculation → goal overview display. Render the global empty state only when `savingGoal` is absent and `expenseGoals` is empty. Do not add goal creation, editing, period filtering or savings-summary behavior to this UC.

## Prompt D: Validation and Error Handling

Set `isLoading = true` and clear stale errors before fetching; show a spinner or skeleton and end loading after success/failure. This viewing UC has no client input validation and no submissions.

For HTTP 401, navigate to the existing `/login` page using existing authentication handling. For server/system or network loading failures, show exactly: "A system error occurred while loading the target, please try again later." Do not display raw exception text in the UI. The API's HTTP 500 message remains the distinct UC server message in Prompt A.

For an empty result, show exactly: "You haven't set any goals yet. Please create your first goal!" and the create-goal affordance described in Prompt B. This wording was explicitly confirmed by the researcher. Keep an absent saving goal distinct from a fully empty result and avoid fabricated zero-valued goals or leftover data from an earlier response.
