---
artifact_type: coding-prompt
status: Approved
uc_id: UC-006
uc_name: Add a new bank account
source_use_case: docs/01-inception/use-cases/uc-06-add-new-account.md
experiment_configuration_artifact: docs/05-experiments/configurations/RQ3-SOL61-MEDIUM-20261011-UC006.json
experiment_configuration_checksum: sha256:e7c82c6b251f521f2e9c88d98f4aeacf7a244c542df6645244ad4f95c5707021
generated_at: 2026-10-11T11:46:47.894+07:00
prompt_generation_timing_method: system_timestamp_delta
prompt_generation_started_at: 2026-10-11T11:46:47.894+07:00
prompt_generation_started_epoch_ms: 1791694007895
prompt_generation_ended_at: 2026-10-11T11:47:32.181+07:00
prompt_generation_ended_epoch_ms: 1791694052182
prompt_generation_duration_seconds: 44.287
figma_source: not-applicable
figma_style_reference: 2026-10-11-001/66:5320 (approved UC005 Balances style only)
google_sheets_source: not-applicable
generation_output_root: finalsource/
functional_tests_allowed: false
schema_artifact: docs/02-construction/implementation/UC-006/schema.json
unresolved_functional_decisions: none
approved_at: 2026-10-11T11:49:20.974+07:00
approval_source: explicit researcher async response in parent chat
approval_message: Approve prompt và schema UC-06
---

# UC-006 Coding Prompt - Add a new bank account

## Generation boundaries

Implement the immutable `docs/01-inception/use-cases/uc-06-add-new-account.md` using project stack conventions. Generate source only under `finalsource/`. Do not create or run functional tests or test cases. Preserve the account-list feature from UC005 and its approved `docs/02-construction/implementation/UC-005/schema.json`. Require approval of this prompt and `docs/02-construction/implementation/UC-006/schema.json` before entity or migration changes. Capture normal generation/repair telemetry and final source hash through the parent workflow; use Docker Compose v2 for FE/BE/MySQL runtime and no native-host fallback. No edit/delete or external bank-linking behavior is introduced.

Functional provenance: the immutable UC supplies all account-creation fields, login prerequisite, flow and messages. Response normalization is the approved project-wide envelope. UC006 has no applicable Figma frame (resolver `no-design`, integrity passed); the approved shared UC005 Balances snapshot is style evidence only. HTTP 201 uses Nest's existing POST success baseline because the UC does not specify a successful status. No Google Sheets source is applicable. Proposed schema assumptions remain Draft until researcher approval.

## Prompt A: Backend API

Build `POST /api/v1/accounts` in `AccountsController` with `AccountsService` business logic. Protect it with the existing `JwtAuthGuard`; obtain `user_id` from `request.user`, as the UC requires. Keep established modules, global `ValidationPipe`, success interceptor and safe exception filter.

Request body:
```json
{"bank_name":"TPBank","account_type":"Checking","branch_name":"District 4","account_number_full":"9704221122334455667","balance":2500000}
```

Use a DTO class: `bank_name` and `account_number_full` are nonempty strings; `balance` is a JSON number and >=0. `branch_name` is optional. Preserve the approved existing field capacities (bank 255, type 64, branch 255); the Draft UC006 full-number capacity is 255 characters. `account_type` is a free string and may use the approved empty default when omitted; do not invent account-type options or numeric-only account-number rules.

Reference the exact proposed persistence contract in `docs/02-construction/implementation/UC-006/schema.json`, after approval: additive nullable full-number column with exact-string NO PAD collation, per-user composite uniqueness, no synthetic backfill, and retained UC005 metadata/balance/relationships. Newly submitted full numbers are saved as entered; last four characters populate `account_number_last_4` (the whole value if shorter). Existing accounts with unavailable full numbers stay NULL; never identify duplicates solely by last4. Check full-number duplicates within the authenticated user's accounts. A database duplicate result for the approved composite constraint also yields the same 409. Map incoming fields explicitly to persistence and return the defined response fields.

Success HTTP 201 domain payload is `{ "account": { "id": 9, "user_id": 1, "bank_name": "TPBank", "account_type": "Checking", "branch_name": "District 4", "account_number_last_4": "5667", "balance": 2500000 } }`. The normalized response is:
```json
{"success":true,"message":"Account created successfully","data":{"account":{"id":9,"user_id":1,"bank_name":"TPBank","account_type":"Checking","branch_name":"District 4","account_number_last_4":"5667","balance":2500000}}}
```

Reuse existing DECIMAL(19,4) persistence and numeric API serialization. Preserve `GET /api/v1/accounts` and its response fields. Invalid data raises `BadRequestException` (400) with field validation messages; a same-user full-number duplicate raises `ConflictException` (409) with `This account already exists in your list.`; other database saving failures raise `InternalServerErrorException` (500) with `Unable to add account at this time. Please try again later.`. Preserve deliberate HTTP exceptions when handling persistence errors. Let the centralized filter produce `{success:false,statusCode,message,timestamp,path}`. Preserve existing JWT failure behavior. Update Swagger to match the actual DTO, status and envelopes.

## Prompt B: Frontend UI

Create `AddAccountForm` with React 18, TypeScript and Tailwind CSS. Expose its page at `/accounts/new` and connect the existing UC005 Add Accounts affordance, including the empty-list link, to that destination. UC006 success returns to the existing `/accounts` route.

The UC006 design mapping is `NOT_APPLICABLE`; do not invent a Figma mapping or claim screenshot equivalence for an uncaptured form. Reuse the existing account-page layout, fonts, colors, spacing and form conventions. Approved style reference only: dataset `2026-10-11-001`, UC005 frame `105. Balances`, node `66:5320`, manifest checksum `sha256:32a1bf61f9efb810894825a2488f2e00f904e58849e183aa8caa984eabbefdb2`, local snapshot `resource/figma-design-dataset/2026-10-11-001/nodes/66-5320`. Do not modify the frozen snapshot or infer any extra screen/API from it.

Render labeled fields Bank (`bank_name`), Account Type (`account_type`), Branch (`branch_name`, optional), Full Account Number (`account_number_full`) and Initial Balance (`balance`, number), plus an Add Account submit button. Keep account number as text so leading zeroes survive. Show field errors next to/below the faulty field and a visible submission error region. Keep the user and entered values on this form after any failure. Account Type remains free text; no unsupported options or business rules.

## Prompt C: Frontend Logic and API Integration

Maintain form state for `bank_name`, `account_type`, `branch_name`, `account_number_full`, `balance`, and submission/error state. Implement asynchronous `handleSubmit` using the existing authenticated Axios/API service. Send `POST /api/v1/accounts` with the five state fields; send balance as a JSON number. Read the created account from `response.data.data.account` or the equivalent typed API-client result.

On success, display the exact toast `Account added successfully`, then navigate to `/accounts`. Ensure the destination reloads/refetches its existing account list so the saved account appears, including after a formerly empty result. Use existing toast/navigation patterns; add only the smallest required success-message handling if none exists. Do not create unrelated state architecture or bank integrations.

## Prompt D: Validation and Error Handling

Before the API call, require Bank and Account Number to be nonblank; require Initial Balance to contain a number >=0. Apply approved persistence capacities consistently. Show detailed validation messages beside the faulty fields and do not call the API on invalid input. Backend remains authoritative. Do not add account-number format restrictions, invented account-type options, arithmetic or extra workflow.

Set `isLoading=true` during submission, disable Add Account, show a loading indication and prevent duplicate submissions. Restore loading state after completion in a finally path. For 400, map returned safe DTO validation messages to the faulty input and show any unassignable message visibly. For 409 display `This account already exists in your list.`. For 500 display `Unable to add account at this time. Please try again later.`. Reuse established handling for authentication/network failures. Preserve all entered values and remain on `/accounts/new` after failure.
