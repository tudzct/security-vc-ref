---
artifact_type: coding-prompt
status: Approved
approved_at: 2026-10-11T16:46:41.134+07:00
approval_source: researcher chat message approve (Draft A-D)
uc_id: UC-008
uc_name: Delete bank account
source_use_case: docs/01-inception/use-cases/uc-08-delete-account-and-related-transactions.md
experiment_configuration_artifact: docs/05-experiments/configurations/RQ3-SOL61-MEDIUM-20261011-UC008.json
experiment_configuration_checksum: sha256:331da38ea65512f27fd2c44068ed87ab378689bc55c042d20ff50394d8430ec5
generated_at: 2026-10-11T16:36:40.986+07:00
prompt_generation_timing_method: system_timestamp_delta
prompt_generation_started_at: 2026-10-11T16:36:40.986+07:00
prompt_generation_started_epoch_ms: 1791711400987
prompt_generation_ended_at: 2026-10-11T16:37:30.260+07:00
prompt_generation_ended_epoch_ms: 1791711450260
prompt_generation_duration_seconds: 49.273
figma_source: not-applicable
google_sheets_source: not-applicable
functional_decision_artifact: docs/02-construction/implementation/UC-008/functional-decision.json
schema_change_required: false
generation_output_root: finalsource/
functional_tests_allowed: false
unresolved_functional_decisions: none
---

# UC-008 Coding Prompt - Delete bank account

## Generation boundaries

Implement the immutable TechnicalReport-derived UC-08 with the researcher-approved error decisions in `docs/02-construction/implementation/UC-008/functional-decision.json`. Preserve the existing account list, details, creation, editing and transaction behavior. Generate application source only under `finalsource/`; do not create or run functional tests or test cases. Capture generation/repair telemetry and final source hash through the parent workflow. Use Docker Compose v2 for FE/BE/MySQL runtime and inspection.

Functional provenance: UC-08 Functional Use-Case Specification and Project-Specific Implementation Context. The researcher approved the Backend Implementation Context's 404 ownership contract and exact 500 message in this chat. No AC/BR IDs are supplied by this UC.

Design provenance: the repository design resolver reports `no-design`, `NOT_APPLICABLE`, with integrity verified. There is no Figma visual target for this UC. Build the specified modal using existing account-page typography, spacing and component conventions. No Google Sheets source is referenced.

Existing source context: NestJS AccountsController/AccountsService and Account/Transaction entities; React AccountListPage, AccountDetailsPage, AccountBalances and the accounts API client. Reuse existing persisted structures without entity, foreign-key or migration changes: `transactions.account_id` references `accounts.id` with RESTRICT; explicitly delete child transactions before their parent account within a database transaction. If implementation reveals a required schema change, propose it for researcher approval before modifying entities or migrations.

## Prompt A: Backend API

**Objective:** Implement permanent bank account/e-wallet deletion and deletion of all its related transactions.

Add `DELETE /api/v1/accounts/:id` to NestJS `AccountsController`, using its existing `v1/accounts` controller path and global `/api` prefix. Protect the endpoint with the existing `JwtAuthGuard`. Request body: none. Obtain accountId from the path parameter with existing parsing conventions and userId from `request.user.id`.

Implement the logic in `AccountsService`:
1. Find the account and check it is owned by the authenticated application user.
2. For a missing account or an existing account whose userId differs, throw `NotFoundException` (HTTP 404) with exactly `Account not found or not owned by current user`.
3. Within one TypeORM database transaction, delete all Transaction records with this accountId, then delete the Account record. Use the same transaction manager for the deletion operations. Do not limit child deletion by status, date or category.
4. Return HTTP 200 only after the transaction commits. On a database or processing failure, roll back changes so the account and related transactions remain unchanged; return HTTP 500 with exactly `A system error occurred; it was not possible to delete the account and related transactions.`. Preserve the defined 404 exception rather than converting it to 500.

The UC domain result is `{ "message": "Account deleted successfully", "deleted_account_id": 1 }`. Apply the approved project normalization through the global interceptor:
`{ "success": true, "message": "Account deleted successfully", "data": { "deleted_account_id": 1 } }`.
The ID must be the actual deleted account's ID. Use controller response-message metadata consistent with existing endpoints.

Let the global exception filter produce `{ "success": false, "statusCode": 404 or 500, "message": "<specified message>", "timestamp": "...", "path": "..." }`. Preserve existing JWT failure handling. Document the endpoint and response contracts through the existing Swagger conventions.

## Prompt B: Frontend UI

**Objective:** Build the UC-defined deletion confirmation modal using React 18, TypeScript and Tailwind CSS.

Create `DeleteAccountModal` under the existing accounts components. Allow the application user to open it from a specific account on My Account and from Account Details. Bind the selected account's ID, bank name and last-four display metadata.

The modal displays:
- Title: `Account Deletion Confirmation`.
- Warning icon.
- Animated warning message: `WARNING: Are you sure you want to delete account [Bank Name] - [**** Last Digit]? This action will PERMANENTLY delete the account and ALL related transactions.`, replacing the placeholders with the selected account's bank name and masked last-four value.
- `Cancel` button.
- Red `Confirm Delete` button.
- Inline error area above the buttons.

Use the existing account UI conventions for layout, font and spacing. No frozen Figma frame applies; a screenshot similarity threshold against a nonexistent frame is not applicable. Cancel or closing the dialog cancels deletion without an API call and leaves the application user on the account list page, following Alternative Flow A.1. Opening the modal must not perform deletion.

## Prompt C: Frontend Logic and API Integration

**Objective:** Connect the modal to the deletion endpoint and complete the successful flow.

Manage `isLoading` and `error` in `DeleteAccountModal`. Implement asynchronous `handleDeleteAccount(accountId)` through the existing typed Axios client and accounts API service. Send DELETE to `/v1/accounts/:id` relative to the client's existing `/api` base path, with the current access token using the existing request-header convention. Send no request body.

Consume the normalized success envelope from Prompt A and read `deleted_account_id` from `response.data.data` or the equivalent typed client result.

After successful deletion, in order:
1. Close the modal.
2. Display `Account successfully deleted.` as a toast/notification.
3. Update the account list state or fetch it again so the deleted account disappears. From Account Details, return to the existing account list route and propagate the success notification/list refresh; do not leave stale details for a deleted account.

Cancellation never sends a DELETE request. On failure retain the modal and account list entry. Do not add unrelated navigation, APIs or account/transaction behavior.

## Prompt D: Validation and Error Handling

**Objective:** Complete the loading state and display backend errors.

Before the DELETE request, set `isLoading = true` and clear the previous error. While pending, disable both Cancel and Confirm Delete and show a spinner on Confirm Delete; prevent duplicate submissions and closing paths from conflicting with the pending operation. Reset `isLoading = false` when the request completes.

Use try/catch and show the backend envelope's exact safe message inside the modal above the buttons. The approved missing/other-owner case is HTTP 404 with `Account not found or not owned by current user`; HTTP 500 uses `A system error occurred; it was not possible to delete the account and related transactions.`. If another backend status such as 403 is returned, display its returned safe message without replacing it with the 404 string. Handle transport failures using existing frontend conventions.

No client input validation is required: there are no editable request fields. Preserve the current authentication integration and existing unrelated endpoint messages.

