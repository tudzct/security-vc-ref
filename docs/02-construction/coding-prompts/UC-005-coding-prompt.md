---
artifact_type: coding-prompt
status: Approved
uc_id: UC-005
uc_name: View list of bank accounts
source_use_case: docs/01-inception/use-cases/uc-05-view-user-account-list.md
experiment_configuration_artifact: docs/05-experiments/configurations/RQ3-SOL61-MEDIUM-20261011-UC005.json
experiment_configuration_checksum: sha256:ef94d949f43be40b3bb0e4a3233dd13739440efc0bda63294403e1b4c9dd465a
generated_at: 2026-10-11T11:36:23.235+07:00
prompt_generation_timing_method: system_timestamp_delta
prompt_generation_started_at: 2026-10-11T11:36:23.235+07:00
prompt_generation_started_epoch_ms: 1791693383235
prompt_generation_ended_at: 2026-10-11T11:38:44.429+07:00
prompt_generation_ended_epoch_ms: 1791693524430
prompt_generation_duration_seconds: 141.195
figma_source: resource/figma-design-dataset/2026-10-11-001/nodes/66-5320
figma_dataset_version: 2026-10-11-001
figma_node_id: 66:5320
figma_manifest_checksum: sha256:32a1bf61f9efb810894825a2488f2e00f904e58849e183aa8caa984eabbefdb2
google_sheets_source: not-applicable
generation_output_root: finalsource/
functional_tests_allowed: false
schema_artifact: docs/02-construction/implementation/UC-005/schema.json
functional_api_decision: docs/02-construction/implementation/UC-005/api-reconciliation.json
functional_navigation_decision: docs/02-construction/implementation/UC-005/navigation-decision.json
unresolved_functional_decisions: none
approval_source: researcher-message-approve
approval_recorded_at: 2026-10-11T11:41:07.061829+07:00
---

# UC-005 Coding Prompt — View list of bank accounts

## Generation boundaries

Extend existing source only under `finalsource/`; preserve the application architecture and UC001–UC004 flows. Do not create or run functional tests or test cases. Use the immutable UC as functional baseline, the approved schema and API decision as data/API contracts, and the frozen dataset as the visual target. Record generation and bounded technical/UI/flow repair telemetry and final source hash through the parent workflow. The researcher approved this prompt, the exact schema and endpoint reconciliation with “approve”. The separate UC006 dependency workflow is authorized; its destination will be integrated only after its own gates and implementation are complete. Source mutation requires activation of this UC005 run.

## Prompt A: Backend API

Implement `GET /api/v1/accounts` in AccountsController, AccountsService and AccountsModule using NestJS 11, TypeScript and the existing TypeORM Account repository. Use the existing JwtAuthGuard; obtain the authenticated user id from the same request payload as the baseline. Accept no request body or caller-supplied user id. Find all Account rows with that user_id, preserving their existing IDs, balances and ownership.

The successful HTTP 200 domain payload is `{ user_id, accounts }`. Each account contains exactly `id`, `bank_name`, `account_type`, `branch_name`, `account_number_last_4`, and numeric `balance`. Return `{ user_id, accounts: [] }` when no linked account exists. Let the existing global interceptor emit `{ success: true, message: "Request completed successfully", data: { user_id, accounts } }`; preserve the inspected baseline default safe message because UC005 supplies no success message. This approved envelope normalization does not change the domain fields.

Apply only the separately approved four-column schema migration and metadata entity mapping. Preserve existing DECIMAL(19,4) balance, relationship, index, timestamps and disabled synchronize. Do not invent account creation/update/deletion behavior or synthesize bank metadata for existing rows.

The existing TransactionLookupsController currently owns this endpoint with a selector-array response. Follow the approved API reconciliation: replace only that handler, preserve categories, and adapt the existing transaction-options frontend consumer to the UC005 account payload while retaining AccountOption[] at the AddTransactionForm boundary. Do not leave duplicate handlers.

Invalid/expired token remains HTTP 401 from the existing guard. A query/internal failure throws InternalServerErrorException with `A system error has occurred, please try again later.` and HTTP 500. The centralized filter emits `{ success: false, statusCode, message, timestamp, path }` with that safe message. Do not bypass interceptor/filter to imitate raw UC response examples.

## Prompt B: Frontend UI

Create AccountListPage with React 18, TypeScript, Tailwind CSS 3 and the established API/component/page separation. Expose the Bank Account page at `/accounts` and make the existing Balances navigation entry open it while retaining the existing Transactions entry. Resolve only dataset `2026-10-11-001`, node `66:5320`, frame `105. Balances`, natural viewport 1440 × 1024; manifest SHA-256 is `32a1bf61f9efb810894825a2488f2e00f904e58849e183aa8caa984eabbefdb2`.

Reconstruct the complete frozen component hierarchy and static assets: dark 280px sidebar, logo, all menu entries with Balances active, logout/profile area, header date/notification/search, Balances title, account-card grid, card headings, bank labels, last digits, amounts, card footer slots, and Add/Edit account card. Keep static images/SVGs in their exact design slots and natural root dimensions, using downloaded checksum-addressed local assets. Never render the design screenshot/export as the page or as an implementation asset. Preserve baseline auth profile data where already available.

Cards show API bank name, account type, masked final-four characters and balance; also display branch_name, which UC005 requires but the captured card omits, as a minimal token-consistent label in the account details area. Record this visual inference downstream. Use 'Not provided' for legacy empty metadata only if the schema proposal is approved. The screenshot’s five account records are design fixture examples; production cards must reflect returned API data.

Figma-only Remove, Details, Edit Accounts, search, notification and unrelated navigation are visual-only unless existing approved baseline behavior already exists. Preserve existing logout behavior. The UC-required add-account affordance must be visible in the empty state; integrate an approved existing add-account destination if available. If no destination exists, record this dependency and do not invent account-creation business behavior. Resolve that navigation dependency before declaring the runtime flow complete.

The FE skill must record every visible node/group, achieve 100% structural coverage, rebuild Docker and compare at deterministic 1440 × 1024 with perceptual similarity >= 0.90 using synthetic screenshot-matching fixture data. Compare functional live-data states separately so real API values do not masquerade as design fixtures. Record omitted controls or branch-label placement rather than silently dropping them.

## Prompt C: Frontend Logic and API Integration

Implement a typed account API service and fetchAccounts logic in AccountListPage using the established Axios client and useAuth session. Maintain `accounts`, `isLoading`, and `error` state. On entry, request `GET /api/v1/accounts` with `Authorization: Bearer <access_token>` from the current session and no body. Consume the normalized `response.data.data.accounts`, update accounts, clear the old error, and finish loading. Preserve request cancellation on unmount and established authentication navigation conventions.

Display the complete returned list without inventing pagination/filtering. An empty list shows `You haven't linked any accounts. Please add an account,` and the add-account affordance required by the UC. Preserve the transaction form’s existing account selector behavior through the approved adapter in getTransactionOptions.

## Prompt D: Validation and Error Handling

While loading, display a spinner or skeleton instead of the account list. For HTTP 401, redirect to `/login` using the established auth flow and display a request to log in again. For HTTP 500, display `A system error has occurred, please try again later.` on the Bank Account page. Preserve the empty-list message and add-account affordance. A data-viewing page requires no new input validation. Do not add unrelated APIs, forms, transactions or account operations.
