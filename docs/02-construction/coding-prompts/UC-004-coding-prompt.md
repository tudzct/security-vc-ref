---
artifact_type: coding-prompt
status: Approved
approved_at: 2026-10-11T03:26:14.266+07:00
approval_source: researcher current-chat message "approve"
uc_id: UC-004
uc_name: Add a new transaction
source_use_case: docs/01-inception/use-cases/uc-04-create-new-transaction.md
experiment_configuration_artifact: docs/05-experiments/configurations/RQ3-SOL61-MEDIUM-20261011-UC004.json
experiment_configuration_checksum: sha256:0093e240b61cb08fab98b978917a9ed6cc5c6c4acd7c7bf6e10f8bc4b20c7d47
generated_at: "2026-10-11T03:24:38.274+07:00"
prompt_generation_timing_method: system_timestamp_delta
prompt_generation_started_at: "2026-10-11T03:24:38.274+07:00"
prompt_generation_started_epoch_ms: 1791663878274
prompt_generation_ended_at: "2026-10-11T03:25:27.992+07:00"
prompt_generation_ended_epoch_ms: 1791663927992
prompt_generation_duration_seconds: 49.718
figma_source: not-applicable
google_sheets_source: not-applicable
functional_decisions_artifact: docs/02-construction/implementation/UC-004/functional-decisions.json
schema_artifact: docs/02-construction/implementation/UC-004/schema.json
schema_status: Approved
generation_output_root: finalsource/
functional_tests_allowed: false
schema_authorization_source: researcher current-chat delegation
schema_authorized_at: "2026-10-11T03:29:32.246+07:00"
---

# UC-004 Coding Prompt - Add a new transaction

## Generation boundaries

Generate source only under `finalsource/`, using the immutable TechnicalReport-derived UC, the approved functional decisions, project framework rules and existing source conventions. Do not create or run functional tests or test cases. Preserve existing login, registration and transaction-list behavior. Capture generation/repair telemetry and the final source hash through the parent workflow; bounded technical/UI/flow repair has a maximum of 10 repairs. FE/BE/MySQL runtime gates use Docker Compose v2; unavailable daemon or Compose is BLOCKED.

Functional provenance is the complete UC's Main Flow steps 1–11, Alternative Flows A.1/A.2, UI Integration and Backend/UI/Logic/Validation contexts. The UC contains no explicit AC/BR identifiers; do not invent any. Approved downstream decisions are UC004-DATE-FIELD, UC004-SUBMISSION-FIELDS and UC004-LOOKUP-APIS in the functional-decisions artifact. Apply the approved response envelopes automatically.

Connected-source resolution is `no-design`, checksum-valid and consistent with the Confirmed configuration's `NOT_APPLICABLE` mapping from `docs/00-context/FIGMA-LINK-REVIEW.md`. There is no UC-004 frame/node or dataset visual target; the generic Figma wording in the UC supplies no design link. Use the UC's UI Notes and the existing Transactions style. No Google Sheets source is referenced.

Existing source context: NestJS TransactionsController/TransactionsService and Transaction/Account entities, React TransactionsPage/TransactionsLayout, authenticated session and Axios client. Current storage has transaction fields but no categories, transaction category relation or account balance; current transaction API only lists transactions. The Approved `schema.json` now covers categories, `transactions.category_id`, `accounts.balance`, compatibility with existing data and the exact selector API contracts. The researcher explicitly delegated these decisions in the current chat; use the recorded contract before entity/migration edits. Do not invent category/account creation, transfer, account provisioning or seed workflows. Preserve the existing source until these gates and prompt approval are satisfied.

Schema/API gate resolution: use the Approved `docs/02-construction/implementation/UC-004/schema.json` contract, authorized through researcher delegation. The approved choices are: category_id is nullable only for historical rows, account balance initializes to 0.0000 without reconstructing history, and selectors return the arrays specified there. No further schema/API decision is pending within that contract.

Unresolved functional decisions: none. The UC specifies error status 400 but no explicit success status; retain NestJS POST's default 201. Do not add a second success-envelope layer.

## Prompt A: Backend API

**Objective:** Implement transaction creation, UC input validation, account-balance update and error handling.

Extend `finalsource/be/src/modules/transactions/` with `POST /api/v1/transactions`, a creation DTO and service operation. Protect it with the existing `JwtAuthGuard`; obtain the application user's ID from the authenticated request. Retain the existing GET endpoint unchanged.

**Canonical request format:**

```json
{
  "accountId": 3,
  "transactionDate": "2023-05-17T00:00:00Z",
  "type": "Expense",
  "itemDescription": "Movie Ticket",
  "category_id": 3,
  "shopName": "Inox",
  "amount": 150000,
  "paymentMethod": "Credit Card",
  "status": "Complete"
}
```

The approved date-field decision makes `transactionDate` canonical. Accept the legacy `"transaction Date"` alias; reject conflicting simultaneous values. Map Transaction Name / Item Description to `itemDescription`, not a new persisted field. Optional `shopName` and `paymentMethod` persist empty strings when omitted; omitted `status` defaults to `Complete`. Do not infer Related Account/transfer semantics.

Validate a nonblank item description, amount greater than zero, a valid Revenue/Expense type and a valid transaction date. Category must exist and belong to the authenticated application user, as explicitly required by the Backend Implementation Context. Payment account must belong to the same application user. An Expense requires sufficient account balance. In one database transaction, save the transaction and add the amount for Revenue or subtract it for Expense from the related account balance; commit together and roll back on failure. Follow the approved fixed-precision storage and existing date conventions; do not add new monetary/timezone rules.

**Domain success payload from UC:**

```json
{
  "transactionId": 8,
  "accountId": 3,
  "transactionDate": "2023-05-17T00:00:00Z",
  "type": "Expense",
  "itemDescription": "Movie Ticket",
  "shopName": "Inox",
  "amount": 150000,
  "paymentMethod": "Credit Card",
  "status": "Complete",
  "receiptId": null,
  "createdAt": "2023-05-17T08:12:00Z",
  "category_id": 3
}
```

Return actual persisted IDs/timestamps rather than example constants. The normalized HTTP 201 response is `{ success: true, message: "Transaction created successfully", data: <domain payload above> }`. Return the domain payload through the existing interceptor, setting the handler's `responseMessage` metadata to the UC message.

**Errors:** Invalid/missing input, invalid account/category or insufficient Expense balance produce HTTP 400 with `"Invalid or missing transaction data"`. Use `BadRequestException` and the centralized filter to produce `{ success: false, statusCode: 400, message: "Invalid or missing transaction data", timestamp, path }`. Preserve the existing guard's authentication behavior and centralized handling of unexpected failures.

Implement authenticated `GET /api/v1/categories` and `GET /api/v1/accounts` using the now-approved schema/API contract to populate the form; do not invent endpoints or hardcode example IDs as selectable data.

## Prompt B: Frontend UI

**Objective:** Build the UC's Add Transaction form within the existing Transactions page style.

Create `AddTransactionForm` using React 18, TypeScript and Tailwind CSS 3, with page/component/service separation. Integrate the UC's “Add transaction” trigger into `TransactionsPage` and show the form from that trigger without inventing an additional public route. Reuse `TransactionsLayout` and existing typography/spacing conventions.

Use rounded card corners, faint input borders, vertical field arrangement, clear labels and a blue Save button. Render Transaction Name / Item Description, Category selector, numeric Amount, Revenue/Expense radio or select, Payment Account selector, Transaction Date input, optional Shop Name and Payment Method inputs, and Cancel. Transaction Name and Item Description are one field under the approved decision. Do not add a functional Related Account control.

Cancel returns to `/transactions` and the transaction-list view; this follows the explicit UI Integration rule. Target Figma frame/node/checksum and detailed mapping: not applicable. No Figma similarity threshold applies to UC-004; derive styling from UC notes and current Transactions components. Keep labels, loading indicator and inline errors understandable within that layout.

## Prompt C: Frontend Logic and API Integration

**Objective:** Submit the form and complete the UC's success flow.

Maintain state for `itemDescription`, `amount`, `categoryId`, `type`, `accountId`, `transactionDate`, optional `shopName`/`paymentMethod`, loading and field errors. Load category/account options via the approved selector contracts and the existing session; selectors display real returned options. Preserve entered form data when submission fails.

Implement asynchronous `handleSubmit` through a typed creation helper in `finalsource/fe/src/api/transactions.ts` and the existing `httpClient`. Its base URL already includes `/api`, so call `/v1/transactions`. Supply the existing session's bearer access token using the established API-client pattern.

Send `accountId`, canonical `transactionDate`, `type`, `itemDescription`, `category_id`, `amount`, optional `shopName` and `paymentMethod`. Convert the date input to the UC's ISO date-time representation using existing conventions. Omitted optional strings and status follow Prompt A defaults. Use selected IDs and entered values rather than sample constants.

Consume the normalized envelope via `response.data.data`. After success, display `"Transaction added successfully."`, reset the form, return to `/transactions` and refresh the transaction list so the new entry appears. Keep the toast visible through the return to the list. Preserve existing list filtering and pagination behavior. Do not attach APIs/navigation to unrelated visual controls.

## Prompt D: Validation and Error Handling

**Objective:** Complete client-side validation, loading and failure behavior.

Before any submission request, require nonblank Transaction Name / Item Description, Amount greater than zero, and selected Category and Payment Account. Show each validation error directly below its input and do not call the API on invalid client input. Backend remains authoritative for category/account ownership and sufficient balance.

Immediately before the request, set `isLoading = true`; disable Save, display a spinner and prevent duplicate submission while in flight. Restore loading state after completion using `finally`.

For HTTP 400, 422 or 500, display the UC toast `"Cannot add transaction at this time. Please try again later."`. Keep the application user on the form with entered data. Show corresponding inline errors for invalid inputs when supported by known field validation or the approved API error contract; do not invent backend field-error payloads. For invalid account or insufficient balance, display an error and remain on the form as required by A.2. Preserve the existing authentication-error behavior. Do not add unsupported validation, business behavior or tests.

