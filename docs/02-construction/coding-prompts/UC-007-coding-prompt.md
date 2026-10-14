---
artifact_type: coding-prompt
status: Approved
uc_id: UC-007
uc_name: Edit account information
source_use_case: docs/01-inception/use-cases/uc-07-edit-account-information.md
experiment_configuration_artifact: docs/05-experiments/configurations/RQ3-SOL61-MEDIUM-20261011-UC007.json
experiment_configuration_checksum: sha256:9d1c60f6a64e8a20873fa5f3c60afe829c7f15a61af77dd61d4787a5ea6ce719
generated_at: 2026-10-11T12:18:24.255+07:00
prompt_generation_timing_method: system_timestamp_delta
prompt_generation_started_at: 2026-10-11T12:18:24.255+07:00
prompt_generation_started_epoch_ms: 1791695904256
prompt_generation_ended_at: 2026-10-11T12:19:29.303+07:00
prompt_generation_ended_epoch_ms: 1791695969304
prompt_generation_duration_seconds: 65.048
figma_source: not-applicable
figma_resolution: no-design
figma_mapping_authority: docs/00-context/FIGMA-LINK-REVIEW.md
google_sheets_source: not-applicable
referenced_approved_schema: docs/02-construction/implementation/UC-006/schema.json
generation_output_root: finalsource/
functional_tests_allowed: false
unresolved_functional_decisions: []
approved_decisions: [D1, D2, D3]
approval_source: researcher message "approve" in current chat
approved_at: 2026-10-11T12:20:11.865116+07:00
---

# UC-007 Coding Prompt - Edit account information

## Generation boundaries

Implement the immutable UC's edit-account flow under `finalsource/fe` and `finalsource/be`, preserving existing login, account-list and account-creation behavior. Use React 18, TypeScript, Tailwind, React Router 7 and the existing Axios client; use NestJS 11, TypeORM/MySQL, class-validator, Swagger and the existing controller/service/entity structure. Follow the target manifests and lockfiles. Do not create or run functional tests or test cases. Record generation/repair telemetry and the final source hash through the parent workflow; Docker Compose v2 is the required runtime.

Functional provenance: the complete UC-07 Functional Use-Case Specification and Project-Specific Implementation Context are authoritative. The UC provides no AC/BR identifiers; retain its main-flow steps 1–13 and A.1/A.2/E.1 as traceability anchors. Dataset resolution reports `no-design` with valid integrity; no Figma frame applies. Build the UC-required UI using existing application styles without claiming Figma fidelity.

Reuse the persisted account contract approved in `docs/02-construction/implementation/UC-006/schema.json`: existing account entity, ownership relation, columns, fixed-precision `DECIMAL(19,4)`, timestamps and per-user full-number unique index. No new column, index, entity or migration is proposed. Map persisted `id` to UC-007's response field `account_id`; retain existing `id` contracts on list/create endpoints.

### Approved functional decisions

- **D1 — Detail data and entry flow:** Existing list/create APIs do not return the full account number, and the current frontend has no functional Account Details route. Propose `GET /api/v1/accounts/:id`, protected by the existing JwtAuthGuard, with authenticated ownership checks and a 200 response `{ success: true, message: "Account details retrieved successfully", data: { account } }`. Its `account` fields match the PUT result below; a legacy unknown full number is `null`. Use 404 for missing accounts, 403 with the UC permission message for another owner's account, and 500 with `An error occurred while loading account data. Please try again later.`. Add the minimal Account Details page and wire existing Details controls to it. This supporting public API requires approval; do not implement unrelated UC-009 behavior.
- **D2 — Number validity and duplicate handling:** Reuse the approved baseline interpretation: full number is a nonblank string up to 255 characters, preserved as entered, without inventing numeric-only or bank-specific rules. Derive `account_number_last_4` from the last four characters (or the complete string when shorter); require the supplied last-four field to match this result, otherwise return 400 with a field message. Preserve the existing per-user unique index and return the baseline 409 message `This account already exists in your list.` when an edit conflicts with another account of the same application user. Show that message below Full Account Number. UC-007 does not specify this conflict case, so it requires approval.
- **D3 — Field requirements and legacy rows:** Bank and Account Type must be nonblank, with existing maximum lengths 255 and 64. Full Account Number is required under D2. Branch remains a string up to 255 characters and may be empty, consistent with the approved baseline. Balance is a finite number >= 0 within the existing decimal capacity; preserve the existing monetary mapping. Prefill legacy `null` full numbers as an empty input requiring the application user to enter the real value; never fabricate a number. Reject empty legacy Account Type on save until corrected. A PUT submits all six fields; do not introduce partial-update semantics.

Approval of this exact Draft includes D1–D3 and reuse of the referenced schema with no schema mutation. Researcher approved this exact Draft and D1–D3 with message "approve" in the current chat. Source generation remains gated on activation of one configured run.

## Prompt A: Backend API

**Objective:** Implement account editing in AccountsController and AccountsService.

Create `PUT /api/v1/accounts/:id`, using the existing global `/api` prefix and controller path `v1/accounts`. Protect it with the existing JwtAuthGuard. Extract the authenticated application user's ID from `request.user`. Resolve the account by the path ID, return NotFoundException (404) if absent, and verify its `user_id` matches the authenticated ID before editing. For a mismatch, throw ForbiddenException (403) with `You do not have permission to edit this account information.`.

**Request format:**

```json
{
  "bank_name": "Vietcombank",
  "account_type": "Checking",
  "branch_name": "District 3",
  "account_number_full": "9704221234567890123",
  "account_number_last_4": "0123",
  "balance": 4500000
}
```

Implement a typed update DTO according to approved D2/D3. Validate input before updating; retain ownership, ID, creation time and related transactions. Persist the edited fields and return the updated timestamp. Serialize balance as a JSON number using the existing account conventions. Apply D2's duplicate result only after approval. Document request, success and errors with Swagger.

**UC domain payload:** `{ "account": { "account_id": 1, "user_id": 1, "bank_name": "Vietcombank", "account_type": "Checking", "branch_name": "District 3", "account_number_full": "9704221234567890123", "account_number_last_4": "0123", "balance": 4500000, "updated_at": "2025-11-01T15:25:00.000Z" } }`.

**Normalized success response, HTTP 200:**

```json
{
  "success": true,
  "message": "Account updated successfully",
  "data": {
    "account": {
      "account_id": 1,
      "user_id": 1,
      "bank_name": "Vietcombank",
      "account_type": "Checking",
      "branch_name": "District 3",
      "account_number_full": "9704221234567890123",
      "account_number_last_4": "0123",
      "balance": 4500000,
      "updated_at": "2025-11-01T15:25:00.000Z"
    }
  }
}
```

Use the global response interceptor; the service returns the domain payload and metadata supplies the message. Use centralized errors `{ success: false, statusCode, message, timestamp, path }`, preserving 400 validation message arrays such as `["balance must not be less than 0"]`, 403's exact permission message and 404 for a missing account. For a database update failure, return 500 with the backend-context message `An error occurred while saving the data. Please try again later.`; the frontend presents the UC's equivalent display wording specified in Prompt D. Preserve expected HttpExceptions rather than replacing them with 500. The approved envelope adaptation changes no business fields or HTTP status.

Implement the supporting GET only if D1 is approved, reusing account lookup, ownership checks and result mapping. No edit/delete/import behavior beyond this UC and the stated supporting detail flow.

## Prompt B: Frontend UI

**Objective:** Build `AccountEditForm` and the minimal Account Details host required by UC-007.

Use the existing application layout, typography, colors and component conventions. The complete required form is titled `Edit [Bank Name] Account` and contains Bank, Account Type, Branch, Full Account Number, Current Balance (VND), Cancel and Save Changes. Display current values when Edit opens. Render inline field-error locations and a form-level error location for errors that cannot be assigned to a field; include the save spinner and feedback toast.

Following approved D1, Bank Account list → Details → Account Details → Edit opens the form/modal. Display the account's fields in the host and update them after saving. Cancel closes the form without a PUT request or modifying displayed account data. Reopening the form uses the latest saved account. Implement only the necessary detail/edit controls; do not add unrelated navigation, transactions, charts or account deletion.

## Prompt C: Frontend Logic and API Integration

**Objective:** Implement the edit flow and synchronize returned account state.

Manage `formData`, `isLoading` and `error` in AccountEditForm, with field errors as needed. After approved D1, load current account details through the existing authenticated Axios client and expose read loading/error states. Use a typed detail model that allows `null` full number for legacy reads and a typed updated model for a successful save. Keep UC-007's `account_id` mapping distinct from the list/create model's `id`.

Implement asynchronous `handleSaveChanges`: validate client input, construct all six request fields from form state (derive last four per D2), send PUT `/v1/accounts/:id` through the existing `/api` client and current authentication convention, and consume `response.data.data.account`. Success actions are: display `Update successful`, replace account-details state with the returned object, and close the form/modal. Ensure the account list reflects saved fields when returning through the existing list reload or state convention. Handle Cancel locally; do not submit changes.

## Prompt D: Validation and Error Handling

**Objective:** Complete client validation, loading behavior and error display.

- Bank and Account Type cannot be blank. Balance must be a finite numeric value >= 0; do not turn an empty input into a valid zero. Apply approved D2/D3 to number, branch and existing storage bounds. Do not call PUT when client input is invalid.
- During save, disable Save Changes, display its spinner and prevent duplicate submissions. Restore editability after a failed request while preserving entered values. Keep the application user on the editing screen after failure.
- For 400, map the returned validation messages below the relevant field; show otherwise unassignable messages in the form error location without discarding them.
- For 403, show toast `You do not have permission to edit this account information.`.
- For 500 or an unavailable update request, show toast `An error occurred while saving data. Please try again later.`.
- For approved D2's 409, show `This account already exists in your list.` below Full Account Number and keep the edit form open.
- For 401, use the established session-expiry/login behavior. For a missing account (404), show a safe unavailable-account state without reporting success. Preserve the existing centralized error envelope and API-client conventions.

Do not add validation or business behavior beyond the immutable UC, approved baseline and explicit D1–D3 decisions.
