---
artifact_type: coding-prompt
status: Approved
approved_at: 2026-10-11T02:50:22.141+07:00
approval_source: researcher current-chat message "approve"
uc_id: UC-003
uc_name: View the list of transactions
source_use_case: docs/01-inception/use-cases/uc-03-view-transaction-list.md
functional_decisions_artifact: docs/02-construction/implementation/UC-003/functional-decisions.json
schema_artifact: docs/02-construction/implementation/UC-003/schema.json
experiment_configuration_artifact: docs/05-experiments/configurations/RQ3-SOL61-MEDIUM-20261011-UC003.json
experiment_configuration_checksum: sha256:6c1d3b242c534b5a902f6d553d93771c04433820902ab9b34081b28a085470f5
generated_at: 2026-10-11T02:44:25.991+07:00
prompt_generation_timing_method: system_timestamp_delta
prompt_generation_started_at: 2026-10-11T02:44:25.991+07:00
prompt_generation_started_epoch_ms: 1791661465991
prompt_generation_ended_at: 2026-10-11T02:45:32.503+07:00
prompt_generation_ended_epoch_ms: 1791661532504
prompt_generation_duration_seconds: 66.513
figma_source: 2026-08-14-001 / 66:5474 / 107. Transactions
figma_manifest_checksum: sha256:cdf4641a1c54909d329f70bfe2ecf9590ed63c698d7ca5524b6663a39b44555a
figma_snapshot_dir: resource/figma-design-dataset/2026-08-14-001/nodes/66-5474
google_sheets_source: not-applicable
generation_output_root: finalsource/
functional_tests_allowed: false
---

# UC-003 Coding Prompt - View the list of transactions

## Generation boundaries

Implement this immutable TechnicalReport-derived UC and its approved downstream empty-state decision. Generate application source only under `finalsource/`. Do not create or run functional tests or test cases. Preserve existing login and registration behavior. Capture generation/repair telemetry and the final source hash through the parent workflow. Run FE/BE/MySQL only through Docker Compose v2. Before source mutation, require this prompt and its referenced schema to be Approved and exactly one configured run to be activated through the parent workflow's assignment resolver.

Use React 18, TypeScript, Vite 8, Tailwind CSS 3, React Router 7 and Axios on FE; NestJS 11, TypeORM 0.3, MySQL, class-validator/class-transformer and Swagger on BE. Follow existing component/page/API-service and controller/service/DTO/entity separation. Derive behavior from this UC, project context and the approved schema; do not implement account creation, transaction creation, editing, deletion, search or other use cases. Do not change the immutable UC or frozen Figma snapshot.

Functional provenance: `docs/01-inception/use-cases/uc-03-view-transaction-list.md`, Main Flow 1–7, A.1–A.3, E.1 and implementation contexts A–D. Empty-state conflicts are resolved by the Approved `functional-decisions.json`; do not request that decision again. Persistence assumptions are proposed in Draft `schema.json` and must be explicitly approved before entities/migrations change. The proposed HTTP 400 convention for invalid query input and the schema's numeric/date assumptions are also subject to researcher approval of this Draft; no other functional decision remains unresolved.

## Prompt A: Backend API

Create `GET /api/v1/transactions` in `TransactionsController`, with business logic in `TransactionsService`. Protect the endpoint using the UC-required `JwtAuthGuard`. Existing login signs `{ sub: user.id }`; integrate token verification with this established token contract and obtain the application user's ID from the authenticated request. Do not change authentication APIs.

Query parameters:

- `type`: required, exactly `All`, `Revenue` or `Expense`.
- `limit`: number of records, default `10`; proposed query contract: positive integer, no additional arbitrary maximum.
- `offset`: starting record position, default `0`; proposed query contract: nonnegative integer.

Retrieve completed transactions for the authenticated user, as defined by the UC description. Filter by `type` only for Revenue or Expense; All includes both. Sort by `transactionDate` descending and paginate using limit/offset. A secondary transaction ID descending order for equal dates is a proposed deterministic paging convention in the schema. Count all matching transactions before pagination. `hasMore` is `offset + returnedRows.length < total`.

Use only the approved `schema.json` mapping for required persistence. Current source has users and their create migration but no accounts/transactions entity or migration; the schema approval is required. Do not invent additional persisted fields or infer concrete schemas from unrelated UCs.

The domain payload is `{ data: Transaction[], total: number, hasMore: boolean }`. Each Transaction preserves these UC fields: `transactionId`, `accountId`, `transactionDate`, `type`, `itemDescription`, `shopName`, `amount`, `paymentMethod`, `status`, `receiptId`, `createdAt`. `receiptId` may be null. Map DB `id` to `transactionId`. Monetary and UTC date conversion follow the approved schema. Return HTTP 200 through the existing global interceptor:

```json
{
  "success": true,
  "message": "Request completed successfully",
  "data": {
    "data": [
      {
        "transactionId": 1,
        "accountId": 3,
        "transactionDate": "2023-05-17T00:00:00Z",
        "type": "Expense",
        "itemDescription": "GTR 5",
        "shopName": "Gadget & Gear",
        "amount": 160.00,
        "paymentMethod": "Credit Card",
        "status": "Complete",
        "receiptId": null,
        "createdAt": "2023-05-17T08:12:00Z"
      }
    ],
    "total": 1,
    "hasMore": false
  }
}
```

The inner `data` array is part of the UC domain contract. Preserve it rather than flattening pagination fields or bypassing the interceptor. No success message is specified in the UC, so use the inspected project default above.

For an absent/invalid type, the Draft proposes HTTP 400 with `Invalid type parameter`. Invalid limit/offset uses the existing query-validation convention with HTTP 400. Preserve E.1 HTTP 401 for authentication failure and HTTP 500 for query/server failure. Use the global filter's `{ success: false, statusCode, message, timestamp, path }` envelope and established messages; do not return raw error objects from the controller. Document the query parameters and response envelope in Swagger.

## Prompt B: Frontend UI

Create `TransactionsPage` at `/transactions`, accessible through the Transactions sidebar entry. All is selected on initial entry. Required controls: All, Revenue and Expense tabs; transaction item icons; columns Items, Shop Name, Date, Payment Method, Amount; and Load More only while `hasMore` is true.

Use the exact frozen design dataset `2026-08-14-001`, node `66:5474`, frame `107. Transactions`, manifest checksum `sha256:cdf4641a1c54909d329f70bfe2ecf9590ed63c698d7ca5524b6663a39b44555a`. The local snapshot is `resource/figma-design-dataset/2026-08-14-001/nodes/66-5474`, captured `2026-08-14T09:40:00+07:00`, natural viewport 1440 × 1024. Read its local metadata, design context, asset map and images; do not fetch the immutable UC's Figma URL. Dataset integrity was resolved as complete. No Google Sheets source applies.

Reconstruct the complete layout: dark sidebar, branding, navigation icons/labels, active Transactions entry, footer/logout/profile presentation, top date/breadcrumb, notification icon and search presentation, Recent Transaction title, tabs, rounded white table card, row dividers, typography/spacing/colors/shadows and Load More. Existing UC-backed navigation/auth behavior may be reused; other Figma-only controls remain visual-only without new navigation or APIs. Render API data in the rows; the screenshot's sample transactions are design evidence, not production records or an empty-state replacement.

The snapshot captures the frame as a raster image within a minimal node tree. Use the screenshot/export to reconstruct live components; do not render a static whole-page image as the working UI. Record visual reconstruction/inferences downstream when tokens/components must be derived from the raster. The visible design label `Expenses` maps to API/state `Expense`; retain the frame's label while preserving the exact UC API value. This is presentation normalization only. Detailed mapping is an AI reconstruction record, not a researcher approval gate.

The FE skill must inspect runtime screenshots at the deterministic viewport, retain referenced evidence, reach 100% visible-node structural coverage and target perceptual similarity >= 0.90. Loading, empty and error states must preserve the same visual hierarchy. Do not silently omit design elements or implement unrelated behavior.

## Prompt C: Frontend Logic and API Integration

Add typed Transaction and paginated payload interfaces and a transaction API service using the existing Axios client (`/api` base URL, hence request `/v1/transactions`). Reuse the established access-token storage and authenticated-request conventions.

Maintain `transactions: Transaction[]`, `activeTab: 'All' | 'Revenue' | 'Expense'`, `pagination: { offset, limit, hasMore }`, `isLoading: boolean`, and `error: string | null`. Implement `fetchTransactions(loadMore = false)`. Default limit is 10 and initial offset is 0. Fetch on page entry and activeTab change. Reset offset/list pagination on tab changes; request the activeTab as type. A successful Axios response has the domain payload at `response.data.data`, with rows at `response.data.data.data`.

For a fresh fetch, replace transactions; for Load More, append rows. Track the next offset from the requested offset plus returned row count and update `hasMore` from the backend. Invoke Load More using that next offset. Prevent duplicate simultaneous Load More requests and stale responses from a previous tab from overwriting the current tab. Keep pagination state tied to the currently displayed tab. Only advance pagination after a successful request. Do not invent search/filter behavior beyond the specified tabs or additional navigation after successful retrieval.

## Prompt D: Validation and Error Handling

Set `isLoading` for each request, show a spinner/skeleton instead of the list while loading, and clear loading after either success or failure. Prevent duplicate Load More requests while loading. Client form validation is not applicable; there is no data-entry form.

For API errors including E.1 HTTP 401 and 500, set and display exactly `Could not load transaction list. Please try again.` instead of the list. Do not treat a failed request as an empty result. Preserve the current page offset on failed Load More so a subsequent fetch cannot skip records. Clear the previous error when beginning a new request.

When not loading, no error exists and the current tab contains no transactions, apply the previously Approved functional decision:

- All: `You have no transactions recorded.`
- Revenue/Expense: `You have no transactions for the active Tab`

Do not use the conflicting `You have no transactions yet.` wording. Hide Load More when there is no more data. Empty responses remain successful paginated payloads with an empty array, `total: 0` and `hasMore: false`.
