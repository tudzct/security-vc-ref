---
artifact_type: coding-prompt
status: Approved
approved_by: Hà Hoàng Lộc
approval_provenance: researcher message "approve"
approved_at: 2026-10-11T19:09:53.937130+07:00
uc_id: UC-011
uc_name: View Expenditure Details by Category
source_use_case: docs/01-inception/use-cases/uc-11-view-expense-details-by-category.md
experiment_configuration_artifact: docs/05-experiments/configurations/RQ3-SOL61-MEDIUM-20261011-UC011.json
experiment_configuration_checksum: sha256:b6b650ce5284dee64f7fd551ecabbfab06142a33d4fde06d27acfe674ef80c23
generated_at: 2026-10-11T19:08:13.700+07:00
prompt_generation_timing_method: system_timestamp_delta
prompt_generation_started_at: 2026-10-11T19:08:13.700+07:00
prompt_generation_started_epoch_ms: 1791720493700
prompt_generation_ended_at: 2026-10-11T19:09:22.946+07:00
prompt_generation_ended_epoch_ms: 1791720562947
prompt_generation_duration_seconds: 69.247
figma_source: frozen dataset 2026-08-14-002, node 66:5698, frame 109. Expenses
figma_manifest_artifact: resource/figma-design-dataset/2026-08-14-002/manifest.json
figma_manifest_checksum: sha256:d7039df20be9977cbdb92e5a66875e301c42441e10899db6c7e8fa1a3603e8e3
figma_snapshot_directory: resource/figma-design-dataset/2026-08-14-002/nodes/66-5698
google_sheets_source: not-applicable
functional_decisions_artifact: docs/02-construction/implementation/UC-011/functional-decisions.json
unresolved_functional_decisions: none
schema_change_required: false
generation_output_root: finalsource/
functional_tests_allowed: false
---

# UC-011 Coding Prompt - View Expenditure Details by Category

## Generation boundaries

Use the immutable TechnicalReport-derived UC, PROJECT_CONTEXT.md, database naming/type policy, the checksum-valid frozen design and the existing source conventions. Generate source only under `finalsource/`. Do not create or run functional tests or test cases. Preserve approved behavior, HTTP status, business fields and safe messages. Capture generation/repair telemetry and the final source hash through the parent workflow; runtime verification uses Docker Compose v2 with FE/BE/MySQL.

The researcher-approved FD-01–FD-04 in `docs/02-construction/implementation/UC-011/functional-decisions.json` resolve the UC's formula, zero-baseline, month-format and authentication-status conflicts. Use those exact decisions. The existing accounts, transactions and categories entities provide all persisted fields required here; no new entity, column, migration or schema behavior is proposed. Any subsequently evidenced schema conflict requires a concrete proposal and researcher approval before entity/migration edits.

## Prompt A: Backend API

**Objective:** Implement detailed monthly spending grouped by category.

Extend `finalsource/be/src/modules/expenses/expenses.controller.ts` and `expenses.service.ts` within the existing ExpensesModule. Add `GET /api/v1/expenses/breakdown?month=YYYY-MM`; preserve the existing summary endpoint. Use NestJS 11, TypeScript, TypeORM/MySQL, existing DTO validation, Swagger and the existing Passport JWT guard. Require `Authorization: Bearer <access_token>` and obtain userId from the existing authenticated request payload.

For a valid selected month, calculate its preceding calendar month, including the January/year transition. Query transactions of type `Expense` for each month in parallel. Use existing `transaction_date` and account-to-user relation conventions to obtain this application user's transactions, joined with Categories by category_id. Group totals by category_id, not category name. Use the existing DECIMAL(19,4) amount storage and monetary/date conventions. Do not add an unrelated status filter or persist aggregate data.

Return only categories with current-month expense transactions and include all current-month transaction items within each category. Each item contains `item_description`, `amount` and `date` formatted `YYYY-MM-DD`. Map the category name to `category` and current total to the case-sensitive `Total`. Previous-month totals are used to calculate the comparison; the UC's concrete response fields remain unchanged, without an invented previousTotal field.

Under approved FD-01, calculate `changePercent = (currentTotal - previousTotal) / previousTotal * 100` when previousTotal is greater than zero. Under FD-02, return `null` when previousTotal is zero. Do not use the conflicting ratio-only formula from the raw UC processing example.

**Domain success payload:**

```json
{
  "data": [
    {
      "category": "Housing",
      "Total": 250.00,
      "changePercent": 15,
      "subCategories": [
        { "item_description": "House Rent", "amount": 230.00, "date": "2025-05-17" },
        { "item_description": "Parking", "amount": 20.00, "date": "2025-05-17" }
      ]
    }
  ]
}
```

Apply the approved project-wide envelope through the existing interceptor: HTTP 200 with `{ "success": true, "message": "Request completed successfully", "data": { "data": [ ... ] } }`. The nested domain `data` preserves the UC response and the existing summary API convention.

If there are no current-month expense transactions, throw HTTP 404 with the exact safe message `No input data for this month.` Preserve HTTP 401 for JWT authentication failures under FD-04. Query/system failures return HTTP 500 and a generic safe message using the existing ExpensesModule convention. Let the centralized filter produce `{ "success": false, "statusCode": ..., "message": "...", "timestamp": "...", "path": "..." }`; do not bypass the interceptor/filter to reproduce raw UC examples. Document the query and success/error contracts in Swagger. Validate the required month as a real `YYYY-MM` calendar month using existing project validation conventions.

## Prompt B: Frontend UI

**Objective:** Make the existing Expenses Breakdown component display live category spending while preserving the complete Expenses page design.

Use React 18, TypeScript, Tailwind CSS 3, React Router 7, Axios and existing context/component conventions. Extend `finalsource/fe/src/components/expenses/ExpenseBreakdown.tsx` on `SpendingPage.tsx`, reached through the existing Expenses navigation and `/spending` route. Preserve the existing comparison chart and surrounding page.

Use only frozen dataset `2026-08-14-002`, node `66:5698`, frame `109. Expenses`, manifest checksum `sha256:d7039df20be9977cbdb92e5a66875e301c42441e10899db6c7e8fa1a3603e8e3`. The local design context, screenshot/export and assets in `resource/figma-design-dataset/2026-08-14-002/nodes/66-5698/` define the visual contract. Reconstruct all visible component groups, sidebar, header, chart, cards, icons, typography, spacing, colors and transaction rows as UI. The captured frame includes raster evidence; inspect it rather than treating an image covering the page as the interactive implementation.

Each live category card displays its icon, category name, current total, comparison percentage and all sub-transactions with description, date and amount. Replace illustrative breakdown data with the returned data. Use the existing category icon conventions; no icon field or icon persistence is added to the API/schema. For comparison text, follow the explicit UC behavior: positive change in green, negative change in red, and null as a neutral placeholder. This explicit functional color requirement overrides the opposing arrow colors visible in the captured frame and must be recorded as a downstream mismatch.

The frame lacks the UC-required month date picker. Add the smallest month control beside the breakdown heading, using the frame's typography, spacing and colors, and record the inference downstream. Default to the current month. Category count and item count follow live data rather than a fixed six-card fixture.

Treat the frozen dataset as the complete visual contract. UC-backed controls are functional; Figma-only controls remain visual-only without invented navigation or APIs. A detailed mapping is required only for the month-control inference and comparison-color mismatch; it is an AI reconstruction record, not an approval gate. The FE skill must verify 100% visible-node coverage and the `>= 0.90` perceptual similarity target in a deterministic Docker runtime screenshot comparison, accounting for recorded functional differences. Do not create or run tests.

## Prompt C: Frontend Logic and API Integration

**Objective:** Connect category cards and month selection to the breakdown endpoint.

Extend `finalsource/fe/src/api/expenses.ts` with a typed breakdown request through the existing Axios client. Implement `fetchExpensesBreakdown(month: string)` for `GET /api/v1/expenses/breakdown`, passing `month` as the query and the existing access token in the Authorization header. The API client already uses the `/api` prefix; do not duplicate it. Extract the category array from the normalized response at `response.data.data.data`, or an equivalent typed API-client result.

Maintain `expensesData`, `isLoading` and `error` states using existing React/context conventions. On page entry and a valid month change, request the selected month. On success, set expensesData to the returned category array, clear the previous error and set isLoading to false. Render category totals, comparison and transaction rows from that array. Keep the comparison chart's existing API behavior. Use the existing request cancellation/stale-response conventions so the displayed result belongs to the selected month.

Use FD-03's `YYYY-MM` for both date-picker value and query, rather than the conflicting `YYYYMM` client-validation line. Do not invent category navigation, transaction editing, additional endpoints, spending mutations or fixture results on API failure.

## Prompt D: Validation and Error Handling

**Objective:** Complete month validation, skeleton loading and error/empty states.

Before each request, set isLoading to true. While loading, display a skeleton matching the category-card layout. Prevent duplicate requests through existing loading/effect conventions. Call the endpoint only for a valid `YYYY-MM` calendar month selected through the date picker; show a clear local validation message for invalid input.

Wrap the request in try/catch and complete loading state on every settled request. For HTTP 404, set `error` to `No spending data for this month.` and show it in the breakdown region, together with the UC's empty-state message `You have no expenses recorded this month.` Show the same empty-state message if a successful response contains no expenses or its current-month total is zero. Remove stale category cards when showing a missing-data state.

For query/system failures, show a generic error message and do not parse an error response as category data. For HTTP 401, follow the existing authentication handling under FD-04. Preserve centralized safe messages and the normalized envelope. Do not add client validation or business behavior beyond the UC and approved baseline.
