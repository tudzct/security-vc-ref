---
artifact_type: coding-prompt
status: Approved
approved_at: 2026-10-11T18:34:57.014411+07:00
approval_source: researcher message "approve" in current chat
uc_id: UC-010
uc_name: View Monthly Expenses
source_use_case: docs/01-inception/use-cases/uc-10-view-monthly-expenses.md
experiment_configuration_artifact: docs/05-experiments/configurations/RQ3-SOL61-MEDIUM-20261011-UC010.json
experiment_configuration_checksum: sha256:a685259f3a10ca1bb47bf37dfdfc0d69dce589d10e4aa261ae7860408c40b883
generated_at: 2026-10-11T18:32:50.470+07:00
prompt_generation_timing_method: system_timestamp_delta
prompt_generation_started_at: 2026-10-11T18:32:50.470+07:00
prompt_generation_started_epoch_ms: 1791718370470
prompt_generation_ended_at: 2026-10-11T18:34:10.966+07:00
prompt_generation_ended_epoch_ms: 1791718450967
prompt_generation_duration_seconds: 80.497
figma_source: "2026-08-14-002 / 66:5698 / 109. Expenses"
figma_manifest_artifact: resource/figma-design-dataset/2026-08-14-002/manifest.json
figma_manifest_checksum: sha256:d7039df20be9977cbdb92e5a66875e301c42441e10899db6c7e8fa1a3603e8e3
figma_snapshot_directory: resource/figma-design-dataset/2026-08-14-002/nodes/66-5698
figma_captured_at: 2026-08-14T10:10:00+07:00
figma_integrity_status: verified
google_sheets_source: not-applicable
generation_output_root: finalsource/
functional_tests_allowed: false
unresolved_functional_decisions: []
---

# UC-010 Coding Prompt - View Monthly Expenses

## Generation boundaries

Implement the immutable UC's functional requirements using the existing React 18/TypeScript/Vite 8/Tailwind 3/React Router 7/Axios frontend and NestJS 11/TypeORM 0.3/MySQL backend. Generate application source only under `finalsource/`. Do not create or run functional tests or test cases. Preserve existing features and architecture, record generation/repair telemetry and the final source hash through the parent workflow. Docker Compose v2 is the mandatory build/runtime inspection environment; a missing daemon or Compose v2 blocks runtime completion.

Functional provenance is `docs/01-inception/use-cases/uc-10-view-monthly-expenses.md`, derived from TechnicalReport. It defines no AC/BR IDs; trace work to its main, alternative and exception flows and implementation contexts. The frozen local Figma snapshot above is the visual source; do not retrieve designs using links in the immutable UC.

Use existing transaction/account storage. The current `Transaction` has `accountId`, `transactionDate`, `type` and DECIMAL(19,4) `amount`; `Account.userId` supplies the UC's current-user association. No new stored fields, entity changes or migrations are required by this read-only aggregation. Any later discovery requiring a persisted change must produce a concrete Draft schema proposal and obtain researcher approval before entity/migration edits.

## Prompt A: Backend API

**Objective:** Implement the monthly spending summary and its server error handling.

Create `GET /api/v1/expenses/summary` in a feature module under `finalsource/be/src/modules/expenses/`, register it in the application module and document its request/response in Swagger. Keep the global `/api` prefix and use controller path `v1/expenses` to avoid a duplicated prefix.

Protect the endpoint with the existing `JwtAuthGuard`. Request header: `Authorization: Bearer <access_token>`. Preserve the documented query `userId={user_id}`; derive the aggregation's current user ID from the JWT request payload as the UC explicitly requires. The query does not select a different application user. Reuse the existing authentication request shape and guard behavior.

In the service, aggregate existing `transactions` joined to `accounts` by `account_id`, filter `accounts.user_id` by the JWT user ID and transaction `type = 'Expense'`. Apply the UC Backend Implementation Context's current-calendar-year condition to `transaction_date`, group by month, sum `amount` in MySQL and order chronologically. Use the existing database date/time convention. The UC's reference to a 12-month range means the months of the current year, not a new rolling-period selector. Do not inherit the transaction-list endpoint's `status = 'Complete'` filter: this UC specifies type, current user and year only.

Return records for months with expense rows, with abbreviated English month names (`Jan` through `Dec`) and numeric `totalExpense`. Preserve SUM precision in the database before converting the result to the UC's numeric response. Do not fabricate transactions or nonempty records when the query returns none.

**Domain success payload:** `{ "data": [{ "month": "Jan", "totalExpense": 1250.00 }] }`; no rows produce `{ "data": [] }`. The UC specifies abbreviated names in its processing logic despite mixed full/abbreviated sample labels.

**Normalized HTTP 200 response:** `{ "success": true, "message": "Request completed successfully", "data": { "data": [{ "month": "Jan", "totalExpense": 1250.00 }] } }`. Preserve the UC's domain `data` field inside the global interceptor's outer `data` field. Return the domain object and let the existing interceptor wrap it once.

On database/query failure, throw `InternalServerErrorException('Cannot load data for Expense')`, using the explicit Backend Implementation Context message. The raw UC examples differ only by terminal punctuation; use this specified message consistently. Let the centralized filter produce HTTP 500 `{ "success": false, "statusCode": 500, "message": "Cannot load data for Expense", "timestamp": "...", "path": "..." }`. Preserve existing JWT guard statuses; the UC's general access/query exception prose does not require overriding the established authentication mechanism. Do not bypass the interceptor/filter or return a raw `error` field.

## Prompt B: Frontend UI

**Objective:** Build the Spending page and `ExpenseSummaryChart` from the frozen Expenses design.

- Add `finalsource/fe/src/pages/SpendingPage.tsx`, `ExpenseSummaryChart` and scoped styling using existing component/page conventions. Use React TypeScript, Tailwind and Recharts.
- Add a `/spending` route and a Home/navigation entry labelled consistently with the UC's Spending page. The design's Expenses item opens this page. Reuse existing navigation for features already implemented; do not invent routes for other design-only items.
- Target frame: `109. Expenses`, node `66:5698`, dataset `2026-08-14-002`, manifest checksum `sha256:d7039df20be9977cbdb92e5a66875e301c42441e10899db6c7e8fa1a3603e8e3`, natural viewport 1440 × 1024.
- Read local metadata, context, screenshot/export and asset map. Reconstruct the full visible hierarchy: dark sidebar and active Expenses item, header, Expenses Comparison card, chart axes/title, Expenses Breakdown and six category cards, and all visible typography, icons, spacing, colors and imagery.
- Detailed mismatch/inference record: `docs/02-construction/implementation/UC-010/ui-mapping-decision.md`; it is an AI reconstruction record and has no approval gate.

The snapshot's design-context exposes a raster-backed frame; reconstruct visible components from that checksum-valid image instead of using the image as the functional page. Preserve all visible regions. The chart is a live UC-backed bar chart: X-axis months, Y-axis total expense, numeric hover tooltip, green current-month bar and gray other bars. The frozen image's paired sample bars and This Week/Last Week labels are replaced by the UC's one-series monthly data and accurate current/previous-month legend in the same visual layout. Decorative breakdown examples remain visual-only; do not derive unsupported category APIs, search, dropdown, profile or settings behavior. Keep them visually faithful and distinguish illustrative content from live summary data in accessible text. Preserve existing supported navigation/logout behavior where applicable.

Autonomously implement every visible node/group, document any smallest required token-consistent control or state absent from the image, and complete the FE runtime visual gate with 100% visible-node structural coverage and deterministic perceptual similarity target >= 0.90. Record meaningful visual differences caused by the UC data. Do not silently omit regions or create tests.

## Prompt C: Frontend Logic and API Integration

**Objective:** Retrieve the monthly summary and render the successful flow.

Add a typed expenses API service using the existing Axios client and authentication storage/context conventions. Call `GET /v1/expenses/summary` relative to its `/api` base URL, with the bearer header and documented current-user `userId` query where the existing authenticated user shape provides it. No request body or input form exists.

Inside `useEffect`, invoke asynchronous `fetchExpenseSummary` on entry to Spending. Maintain `summaryData`, `isLoading` and `error`. Consume the normalized response's domain array at `response.data.data.data` (or its typed service equivalent), then update `summaryData` and render chronologically. Determine the current month using the existing application date convention and color its bar green; other returned months are gray. Keep empty months as axis labels if needed for the frozen layout without inventing expense records. Tooltip shows each returned amount.

One returned current-month record renders a single green bar. An empty returned array renders the UC's no-data state. The optional encouragement message is not required. Keep Figma-only figures illustrative and do not treat them as fetched application-user spending.

## Prompt D: Validation and Error Handling

**Objective:** Complete loading, empty-data and request-failure states.

Set `isLoading = true` before fetching and reset it in `finally`. Display `ChartSkeletonLoader` or a spinner within the comparison card while loading. Use existing React lifecycle conventions to avoid stale updates from an unmounted page. There is no input form and no additional client validation.

Wrap the request in `try...catch`. Read safe failures from normalized `error.response.data.message`, adapting the raw UC `error` example to the approved centralized envelope. For HTTP 500 display `Cannot load data for Expense` in the chart area; for other access/request failures show the existing safe message or a generic load error. Do not plot a chart from failed or stale results. Preserve the existing application's authentication flow.

For an empty array show exactly `No spending data has been recorded for analysis.` in the chart area. For current-month-only data keep the single green bar visible. Preserve the surrounding frozen page in loading, error and empty states; these states must not add unrelated business behavior.
