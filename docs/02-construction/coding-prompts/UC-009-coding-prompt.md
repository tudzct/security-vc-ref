---
artifact_type: coding-prompt
status: Approved
uc_id: UC-009
approved_at: 2026-10-11T17:29:12.824027+07:00
approval_source: researcher chat message approve responding to the Draft A-D approval request
uc_name: View Bank Account Details
source_use_case: docs/01-inception/use-cases/uc-09-view-account-details.md
experiment_configuration_artifact: docs/05-experiments/configurations/RQ3-SOL61-MEDIUM-20261011-UC009.json
experiment_configuration_checksum: sha256:f2091017c43f6fb6e90642dff867756bca297e3cff259638b3c6d372a2808428
generated_at: 2026-10-11T17:23:54.947+07:00
prompt_generation_timing_method: system_timestamp_delta
prompt_generation_started_at: 2026-10-11T17:23:54.947+07:00
prompt_generation_started_epoch_ms: 1791714234947
prompt_generation_ended_at: 2026-10-11T17:24:51.478+07:00
prompt_generation_ended_epoch_ms: 1791714291478
prompt_generation_duration_seconds: 56.531
figma_source: "2026-08-14-002 / 106. Account Details / 416:7878"
figma_manifest_artifact: resource/figma-design-dataset/2026-08-14-002/manifest.json
figma_manifest_checksum: sha256:d7039df20be9977cbdb92e5a66875e301c42441e10899db6c7e8fa1a3603e8e3
figma_snapshot: resource/figma-design-dataset/2026-08-14-002/nodes/416-7878
figma_captured_at: 2026-08-14T10:10:00+07:00
google_sheets_source: not-applicable
functional_decisions: docs/02-construction/implementation/UC-009/functional-decisions.md
functional_decisions_status: Approved
unresolved_functional_decisions: none
schema_change_required: false
generation_output_root: finalsource/
functional_tests_allowed: false
---

# UC-009 Coding Prompt — View Bank Account Details

## Generation boundaries

Implement the immutable TechnicalReport-derived UC-09 and the three researcher-approved decisions in the referenced downstream record. Use the existing React 18/TypeScript/Vite 8/Tailwind/React Router/Axios frontend and NestJS 11/TypeORM/MySQL backend architecture. Generate application source only under `finalsource/`. Do not create or run functional tests or test cases. Preserve unrelated existing features. Record generation/repair telemetry, Docker Compose v2 build/runtime evidence and final source hash through the parent workflow.

Researcher approved the shared GET contract replacement, receipt serialization and unchanged persisted amounts in the chat message “approve”. Reuse existing account/transaction entities and migrations without changing schema. New persisted behavior would require a separate complete proposal and approval.

## Prompt A: Backend API

**Objective:** Implement `GET /api/v1/accounts/:id` for bank account details and its five most recent transactions.

Continue `finalsource/be/src/modules/accounts/accounts.controller.ts` and `accounts.service.ts`, with existing module/repository conventions. Preserve `JwtAuthGuard`; obtain the current application user's ID from the authenticated request. The request has a path account ID and `Authorization: Bearer <access_token>`, with no body.

1. Query the account by account ID.
2. If absent, throw `NotFoundException('This account was not found.')`, HTTP 404.
3. If `account.userId !== userId`, throw `ForbiddenException('You do not have permission to view this account information.')`, HTTP 403.
4. Query up to five transactions associated with that account, ordered by transaction date descending, then ID descending for equal dates. Include all statuses; the UC defines no Complete-only filter.
5. Return the account domain object and transaction list, including an empty array when there are no transactions.

The domain payload is directly:

```json
{
  "id": 1,
  "bank_name": "Vietcombank",
  "account_type": "Checking",
  "branch_name": "District 1",
  "account_number_full": "9704221234567890123",
  "Balance": 5200000,
  "recent_transactions": [
    {
      "date": "2025-10-31",
      "amount": -500000,
      "description": "Transfer from Momo",
      "status": "Complete",
      "receipt_id": "RCP001",
      "type": "Expense"
    }
  ]
}
```

This is the UC's illustrative field shape. Apply the approved representation decisions to real rows: map `itemDescription` to `description`, `transactionDate` to date-only `YYYY-MM-DD` using the existing timestamp convention, preserve `status` and `type`, and serialize numeric balance/amount as numbers. Keep the stored amount unchanged; do not infer its sign from type or alter storage. Serialize a non-null numeric receipt ID as its decimal string, and retain null when absent; do not invent an RCP prefix. Preserve existing nullable full account numbers without fabricating data. Retain the case-sensitive `Balance` field and root `id`.

The normalized HTTP 200 response is `{ success: true, message: "Account details retrieved successfully", data: <domain payload> }`, using the existing response interceptor and message metadata. Replace the old GET `data.account` payload and old GET messages with this approved contract. Keep the existing PUT response and Edit behavior intact.

Let the centralized exception filter produce `{ success: false, statusCode, message, timestamp, path }`; preserve the exact 404/403 safe messages above and baseline authentication behavior. Update Swagger documentation to describe the new GET contract. Do not bypass the shared interceptor/filter.

## Prompt B: Frontend UI

**Objective:** Reconstruct Account Details using the frozen design and attach UC-defined behavior.

Continue `finalsource/fe/src/pages/AccountDetailsPage.tsx` with an `AccountDetail` component and existing layout/component conventions.

- Frozen dataset: `2026-08-14-002`.
- Frame: `106. Account Details`, node `416:7878`, natural viewport 1440 × 1024.
- Manifest checksum: `sha256:d7039df20be9977cbdb92e5a66875e301c42441e10899db6c7e8fa1a3603e8e3`.
- Snapshot directory: `resource/figma-design-dataset/2026-08-14-002/nodes/416-7878`.
- Use local design context, screenshot/export, metadata and assets as the complete visual contract. No external Figma access is needed.

Display bank name, balance, account type, branch and full account number in the account information card. Display up to five recent transactions with Date, Description, Amount and Status columns. Reconstruct all other visible frame groups/controls. UC-backed controls are functional; Figma-only controls remain visual-only without invented navigation or APIs. Preserve the existing approved Edit/Delete flows and account-list Details entry point.

The captured context includes a flattened frame asset. Inspect its rendered screenshot to reconstruct actual components with dynamic text and controls; a static screenshot must not substitute for functional account details or transaction content. Record any minimum token-consistent visual inference needed to fit a UC-required field/control/state missing from the frame in downstream evidence.

Do not silently omit visible design elements. The frontend skill must record 100% visible-node structural coverage and run Docker runtime screenshot comparison at the canonical viewport, with deterministic perceptual similarity target >= 0.90. Detailed UI mapping is conditional on inference/mismatch and needs no separate researcher approval.

## Prompt C: Frontend Logic and API Integration

**Objective:** Connect the Details entry point and page to the approved GET response.

Continue the existing Axios client in `finalsource/fe/src/api/accounts.ts` and route `/accounts/:id`. In `AccountDetail`, maintain `accountData`, `isLoading` and `error` states. Implement/adjust `fetchAccountDetails(accountId)` to call `GET /api/v1/accounts/:id` with the session's bearer access token and existing cancellation conventions.

Read the domain object from `response.data.data`, replacing the old GET `response.data.data.account` assumption. On success, call `setAccountData(responseData)`, set loading false, and clear the old error with `setError(null)`. Display live account fields and recent transactions, including the unchanged stored amounts.

Adapt the existing Edit consumer to the new GET payload, mapping `id` to the Edit model's `account_id` and `Balance` to its lowercase `balance` as needed. Preserve the current PUT contract and the saved-account response adapter. Inspect actual Edit/Delete field dependencies and use current account data or already available session/list state rather than fabricating fields or adding unrelated APIs. Preserve functioning Edit/Delete interactions while implementing the details view.

Keep account-list navigation and the Details action connected. On account changes or unmount, prevent stale responses from replacing current state using existing cancellation patterns. Do not invent new business behavior.

## Prompt D: Validation and Error Handling

**Objective:** Complete the UC's loading, empty and failure states.

Before each details request, set `isLoading(true)`. While loading, display a spinner or skeleton instead of account content. Wrap the API request in try/catch and clear loading on completion, respecting cancellation.

- HTTP 404: display `This account was not found.` and redirect to the account list, retaining that visible message there.
- HTTP 403: display `You do not have permission to view this account information.`.
- Other request errors: display `An error occurred, data could not be loaded.`.
- Empty transactions: keep the normal account details visible and display `No transactions have been recorded for this account.`.

Retain existing baseline session/authentication handling without introducing a new authentication flow. Do not display a cancellation as an API failure. No user-input form validation is required by this read-only UC. Preserve baseline path-parameter handling and the server's authoritative status behavior without adding unsupported client validation or business rules.

