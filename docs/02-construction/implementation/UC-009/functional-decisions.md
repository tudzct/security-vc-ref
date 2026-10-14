# UC-009 functional decisions — Approved

Source: `docs/01-inception/use-cases/uc-09-view-account-details.md` (immutable).
Context resolution: `ready`; confirmed configuration `RQ3-SOL61-MEDIUM-20261011-UC009`.
Design: dataset `2026-08-14-002`, node `416:7878`, frame `106. Account Details`; resolver reports `complete` and valid integrity.

Status: Approved. Researcher approval source: chat message “approve”, responding to the three numbered proposed decisions. Approval recorded at 2026-10-11T17:24:51.478+07:00 (system timestamp for recording, not an inferred message timestamp).

Selected decisions: replace the shared GET payload/messages with UC-009 and adapt the Edit consumer; serialize existing numeric receipt IDs as decimal strings or null without an invented prefix; preserve stored amounts unchanged and use type for direction. Alternatives below are retained as proposal history and were not selected. These decisions require no schema changes.

The A–D Draft is now persisted at `docs/02-construction/coding-prompts/UC-009-coding-prompt.md` and awaits separate prompt approval. No application source has been changed.

## 1. Shared GET endpoint contract

Evidence: `finalsource/be/src/modules/accounts/accounts.controller.ts`, `accounts.service.ts`, `finalsource/fe/src/api/accounts.ts`, and `finalsource/fe/src/pages/AccountDetailsPage.tsx`.

The existing `GET /api/v1/accounts/:id` returns `data.account` with `account_id`, `user_id`, lowercase `balance`, account metadata and `updated_at`. The Edit form consumes this contract. Existing GET errors say `Account not found` and refer to permission to edit.

UC-009 requires `data` directly containing `id`, `bank_name`, `account_type`, `branch_name`, `account_number_full`, case-sensitive `Balance`, and `recent_transactions`. Its GET errors are `This account was not found.` (404) and `You do not have permission to view this account information.` (403).

Proposed decision: replace the GET domain payload/messages with the exact UC-009 contract and adapt the existing Edit consumer to that GET payload. Keep the existing PUT response and Edit behavior intact. This changes the shared public GET contract and requires explicit approval. Alternative: approve an additive compatibility payload retaining `data.account` alongside the UC-009 fields; this adds fields beyond the UC example.

Both choices use the approved success/error envelopes. Envelope normalization itself needs no new approval.

## 2. Receipt representation

Evidence: `finalsource/be/src/modules/transactions/transaction.entity.ts` and migration `1791662332988-create-transaction-list-storage.ts` define `receipt_id` as nullable unsigned INT. UC-009 examples show strings such as `RCP001`; no receipt-code mapping is defined.

Proposed decision: expose existing non-null numeric receipt IDs as decimal strings and retain null when absent; do not invent an `RCP` prefix or receipt codes. This explicitly accepts a representation assumption. Alternative: require actual alphanumeric receipt storage; that needs a separate complete schema/migration proposal and approval before entity or migration edits.

## 3. Recent transaction amount semantics

Evidence: `finalsource/be/src/modules/transactions/transactions.service.ts` stores positive amounts and uses `type` to subtract Expense or add Revenue to account balance. UC-009's success example contains both a negative Expense and a positive Expense, so it does not establish a consistent conversion rule.

Proposed decision: return the persisted numeric amount unchanged and use `type` for direction. Alternative: approve an endpoint-specific display conversion with Expense negative and Revenue positive, without changing stored amounts or existing transaction APIs.

## Functional implementation after decisions

Compose the A–D Draft with the selected contracts and exact frozen design provenance, then obtain prompt approval. Query the account by ID, distinguish missing account (404) from another owner's account (403), and fetch at most five transactions by transaction date descending with ID descending as a deterministic tie-break. Do not apply the unrelated transaction-list endpoint's Complete-only filter: UC-009 asks for the most recent transactions without a status restriction.

Render the account card and recent transaction list, loading state, exact empty-state message and status-specific errors. On 404 show the message on the account list after redirect. Preserve existing approved Edit/Delete behavior while reconstructing the design. Record any needed visual inference downstream.

Only after required decisions and A–D approval may run assignment be resolved and source generation activated. Security measurement remains isolated until the repair loop closes.
