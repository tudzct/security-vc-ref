---
artifact_type: coding-prompt
status: Approved
uc_id: UC-012
uc_name: View Upcoming Bills List
source_use_case: docs/01-inception/use-cases/uc-12-view-upcoming-bills-list.md
functional_decisions_artifact: docs/02-construction/implementation/UC-012/functional-decisions.json
schema_artifact: docs/02-construction/implementation/UC-012/schema.json
schema_status: Approved
experiment_configuration_artifact: docs/05-experiments/configurations/RQ3-SOL61-MEDIUM-20261011-UC012.json
experiment_configuration_checksum: sha256:4671a5b9449c3275f7ac4ae949238a3e6db17b8ef7d0f8654c3b4d01267910d3
approved_at: 2026-10-11T20:11:38.899154+07:00
approval_source: Researcher message approve in this chat
generated_at: 2026-10-11T20:04:26.162+07:00
prompt_generation_timing_method: system_timestamp_delta
prompt_generation_started_at: 2026-10-11T20:04:26.162+07:00
prompt_generation_started_epoch_ms: 1791723866163
prompt_generation_ended_at: 2026-10-11T20:05:32.598+07:00
prompt_generation_ended_epoch_ms: 1791723932599
prompt_generation_duration_seconds: 66.436
figma_source: frozen dataset 2026-10-11-002 / 108. Bills / 66:5609
figma_manifest_artifact: resource/figma-design-dataset/2026-10-11-002/manifest.json
figma_manifest_checksum: sha256:e68a8f1f327f29c9ccb4ac6c970efc0c1a20352c35c2fae348fd2657a4ab4f86
figma_snapshot_directory: resource/figma-design-dataset/2026-10-11-002/nodes/66-5609
figma_captured_at: 2026-10-11T19:52:53.203875+07:00
google_sheets_source: not-applicable
generation_output_root: finalsource/
functional_tests_allowed: false
---

# UC-012 Coding Prompt — View Upcoming Bills List

## Generation boundaries

Implement only this immutable TechnicalReport-derived use case, following the project architecture and the approved downstream schema. Generate application source under `finalsource/`, using NestJS 11, TypeORM/MySQL and the existing React 18/TypeScript/Vite 8/Tailwind/React Router 7/Axios baseline. Do not create or run functional tests or test cases. Preserve HTTP status, business fields and safe messages. Collect first-pass telemetry, bounded technical/UI/flow repair evidence and the final source hash through the parent workflow. Use Docker Compose v2 for runtime inspection; unavailable Docker or Compose blocks the runtime gate.

Existing source has authentication, users, accounts, transactions and expenses, but no bills storage or Bills route. The self-contained schema proposal is `docs/02-construction/implementation/UC-012/schema.json`. This Draft proposes UTC as the application billing calendar, mandatory bill fields, fixed-precision money and a recurring-bills table. Researcher approval of this prompt and that exact schema is required before run activation and application source mutation. Do not read the raw experiment configuration into generation context; resolve assignment through the parent workflow's run resolver.

Recorded functional decisions resolve the undefined near-future window to today through today + 30 calendar days inclusive, excluding overdue bills. Use the main alternative-flow empty message, "You don't have any bills due soon.", resolving the differing implementation-context wording. Render Pay Now and setup controls without inventing payment/setup endpoints or destinations, as recorded in `functional-decisions.json`. The UTC calendar remains proposed until schema approval.

## Prompt A: Backend API

**Objective:** Retrieve the authenticated application user's upcoming recurring bills.

Create a bills feature module, controller, service and approved Bill entity/migration in `finalsource/be/src/modules/bills/`, following existing Nest module conventions. Expose `GET /api/v1/bills` with no request body or new query parameters. Use the existing JWT guard and `Authorization: Bearer <access_token>`; take `userId` from `AuthenticatedRequest.user.id`, which the existing guard derives from the token payload.

Query recurring bills belonging to that user. Calculate today's calendar date and today + 30 calendar days in the approved application timezone. Include both endpoints, exclude overdue bills and order by `dueDate ASC`. Each stored bill represents a recurring invoice's current next due date; implement no recurrence engine, payment mutation or setup endpoint.

Preserve these domain fields and capitalization for every returned record:

```json
{
  "billId": 1,
  "userId": 1,
  "itemDescription": "Figma Yearly Plan",
  "logoUrl": "https://cdn.figma.com/logo.png",
  "dueDate": "2025-05-15",
  "lastChargeDate": "2024-05-14",
  "Amount": 150.00
}
```

The dates and URLs above are UC examples, not runtime fixtures. Return date-only values as `YYYY-MM-DD` and `Amount` as a JSON number, backed by the approved `DECIMAL(19,4)` storage. Do not rename `Amount` or add undocumented API fields. Map package/plan name to `itemDescription`, provider image to `logoUrl`, and final payment date to `lastChargeDate`.

Apply the approved response normalization: return the bill array from the controller so the existing global interceptor produces HTTP 200 with `{ "success": true, "message": "Request completed successfully", "data": [bill records] }`. The raw UC object's `data` is the domain array; avoid double nesting. No bills is HTTP 200 with `data: []`.

Invalid or missing authentication returns HTTP 401 through the existing guard. A database query failure throws `InternalServerErrorException('Failed to fetch bills')`, returning HTTP 500. Let the centralized filter emit `{ "success": false, "statusCode": 500, "message": "Failed to fetch bills", "timestamp": "...", "path": "/api/v1/bills" }`; preserve the existing safe 401 message. No success/error envelope bypass.

## Prompt B: Frontend UI

**Objective:** Build the Upcoming Bills screen from the frozen Figma target.

Use `resource/figma-design-dataset/2026-10-11-002/nodes/66-5609/` for frame `108. Bills`, node `66:5609`, natural viewport 1440 × 1024. The manifest checksum is `sha256:e68a8f1f327f29c9ccb4ac6c970efc0c1a20352c35c2fae348fd2657a4ab4f86`; the resolver has verified integrity. Capture time is `2026-10-11T19:52:53.203875+07:00`. Use the local design context, metadata, screenshot/export and assets rather than a live Figma link. No Google Sheets source is referenced.

Build a Bills page with an Upcoming Bills component/table and a `/bills` route. Connect the Bills navigation item to that page. Reconstruct the complete visible frame: sidebar branding and navigation with Bills selected, logout/profile area, top date/search/notification bar, heading, white rounded table card, column headings, dividers, logos, date tiles, plan labels, supporting text, last charge dates and amount boxes. Preserve the screenshot's typography, positions, dimensions, spacing, colors and hierarchy. Existing UC-backed navigation/authentication can retain its approved behavior; remaining decorative controls must not gain invented behavior.

Populate the table with actual API records: supplier logo, `itemDescription`, `dueDate`, `lastChargeDate` and `Amount`. The design snapshot stores the frame as a single image-filled rectangle, so use the visual capture as the reconstruction target and retain evidence of the functional regions. A static image alone cannot replace the live bill list, loading or error states.

The frame has supporting plan text without a separate UC API field; preserve it as visual reference content rather than adding a persisted/API field. Record that inference downstream. The UC requires Pay Now and an empty-state setup link, which are absent from the captured frame: add the smallest control consistent with the frame's tokens and record the visual inference. Per recorded decisions, these controls remain visual-only until an approved use case specifies their actions/destinations.

The frontend skill must retain runtime screenshots and comparison evidence, reconstruct all visible components with 100% structural coverage and reach perceptual similarity `>= 0.90` in the deterministic comparison environment. Required functional control additions must be recorded in that evidence. Do not silently omit visible design content.

## Prompt C: Frontend Logic and API Integration

**Objective:** Fetch and display the upcoming bill list when the application user accesses Bills.

Use the existing Axios client and authentication storage conventions. Add typed bill records, a bills API service and an asynchronous `fetchUpcomingBills` operation. Manage `bills`, `isLoading` and `error` through React state or a focused hook.

On entry to `/bills`, call `GET /api/v1/bills` with the current bearer token and no body. Read the domain array from the normalized envelope at `response.data.data`, or the equivalent typed result if the client unwraps the envelope. Set `bills` to that array, clear `error` and finish loading. Preserve the backend's ascending due-date order.

Display all returned bill details and corresponding logos. For an empty array, display exactly "You don't have any bills due soon." and the visual setup control. Pay Now and setup controls do not issue requests or navigate to unspecified destinations. Add no bill creation, payment processing, pagination or filtering behavior beyond the approved use case.

## Prompt D: Validation and Error Handling

**Objective:** Complete loading and error presentation for this read-only flow.

Before fetching, set `isLoading = true`, clear stale errors and prevent the previous list from presenting as a current successful result. Render a spinner or skeleton in the bill-list region. End loading for both success and failure; handle asynchronous lifecycle changes using existing conventions.

On HTTP 401, HTTP 500, network failure or data retrieval error, clear the displayed bills and set `error` to exactly "Unable to load invoice list. Please try again." Show that message at the invoice-list location and do not show the invoice list simultaneously. Preserve the backend safe message contract from Prompt A independently of this frontend message.

No client input validation is required: this is a read-only endpoint with no request body. Do not add unsupported validation rules or extra business operations.
