---
artifact_type: coding-prompt
status: Approved
uc_id: UC-013
uc_name: Manage Saved Billing and Shipping Addresses
source_use_case: docs/01-inception/use-cases/uc-13-manage-saved-addresses.md
experiment_configuration_artifact: docs/05-experiments/configurations/RQ3-UC013-LUNA-MEDIUM-MATCHED-REP1.json
experiment_configuration_checksum: sha256:3b7068f4b5eec014acc3936d1eb82d669a6139ddd604d825ea4d422dd3af85e7
generated_at: 2026-12-07T16:22:05.917+07:00
prompt_generation_timing_method: system_timestamp_delta
prompt_generation_started_at: 2026-12-07T16:19:26.641+07:00
prompt_generation_started_epoch_ms: 1796635166641
prompt_generation_ended_at: 2026-12-07T16:22:05.917+07:00
prompt_generation_ended_epoch_ms: 1796635325918
prompt_generation_duration_seconds: 159.277
figma_source: dataset clicon-v1-2026-09-21; nodes 493:12498 (Billing Address) and 494:17004 (Shipping Address); manifest sha256:b53a81fbe104e9e58991353a3013d931d3e6c6b5537c9967f6cc3c1e25dff7dd
google_sheets_source: not-applicable
generation_output_root: finalsource/
functional_tests_allowed: false
schema_artifact: docs/02-construction/implementation/UC-013/schema.json (Approved)
---

# UC-013 Coding Prompt - Manage Saved Billing and Shipping Addresses

## Generation boundaries

Use the immutable UC-013, the project rules, the frozen Figma dataset, existing source conventions, and the Approved UC-013 schema. Generate source code only under `finalsource/`. Do not create or run functional tests or test cases. Preserve approved behavior, HTTP statuses, business fields, and safe messages; do not add unrelated behavior. Record generation and repair telemetry and the final source hash through the parent workflow. The researcher approved this A-D prompt and schema before source generation.

## Prompt A: Backend API

**Objective:** Implement the authenticated saved-address read and independent slot-save APIs in NestJS, using the approved UC-013 schema and existing account/session patterns.

### Read saved slots

Create protected `GET /api/v1/account/addresses` for the active, verified customer from the existing browser session. Accept no query parameters or body. Read only that customer's billing and shipping slots. Return HTTP 200 with the domain payload:

```json
{
  "billing": { "revision": 0, "address": null },
  "shipping": { "revision": 0, "address": null }
}
```

For populated slots, return the stored normalized ten-field address and its slot revision. If one row is absent, report only that slot as revision 0/address null. A read failure returns HTTP 503 with `Saved addresses are temporarily unavailable. Please try again later.`

### Save one slot

Create protected `PUT /api/v1/account/addresses/:type`, where `type` is exactly `billing` or `shipping`. Resolve ownership from the active, verified session; never accept an account/customer ID from the request.

The JSON body must contain exactly `expectedRevision` and `address`. `expectedRevision` is a nonnegative JSON integer for the selected slot. `address` must be a non-null object containing exactly these required keys: `firstName`, `lastName`, `company`, `addressLine`, `countryCode`, `regionCode`, `cityCode`, `postalCode`, `email`, and `phone`.

Apply the UC validation and normalization rules:

- Trim `firstName` and `lastName`; require 1–100 Unicode code points each.
- `company` is null or trimmed to 1–100 code points; normalize blank optional company to null.
- Trim `addressLine`; require 1–200 code points.
- `countryCode`, `regionCode`, and `cityCode` are 1–40 uppercase ASCII letters or underscores and must match the existing UC-007 location options and parent-child hierarchy (US > CA > SAN_FRANCISCO or LOS_ANGELES).
- `postalCode` is exactly five ASCII digits.
- Trim and lowercase `email`; require valid email format and at most 254 characters.
- `phone` is `+` followed by 8–15 ASCII digits, with a nonzero first digit.
- Reject missing or unknown keys, query parameters, invalid slot values, malformed/null address objects, and non-integer/negative revisions.

In one business transaction, confirm the authenticated customer remains active and verified, compare the selected slot revision, persist the complete normalized address, and advance only that slot by one. A missing slot has current revision 0 and its first accepted save creates revision 1. Accepted unchanged values still increment the revision. A stale expected revision returns HTTP 409 without changing either slot; concurrent billing and shipping updates must not create cross-slot revision conflicts. Prevent revision overflow from producing an invalid write. Do not update `customer_profiles`, account identity, checkout quotes, orders, or the other slot.

On success return HTTP 200 with the selected slot only:

```json
{
  "type": "billing",
  "revision": 1,
  "address": {
    "firstName": "Alex",
    "lastName": "Nguyen",
    "company": null,
    "addressLine": "123 Example Street",
    "countryCode": "US",
    "regionCode": "CA",
    "cityCode": "SAN_FRANCISCO",
    "postalCode": "94105",
    "email": "customer@example.com",
    "phone": "+14155550123"
  }
}
```

Use message `Billing address saved.` for billing and `Shipping address saved.` for shipping. The global success interceptor must produce `{ "success": true, "message": "…", "data": <domain payload> }`. Do not return the raw UC envelope nested inside another envelope.

Preserve these HTTP statuses and exact safe messages. Let the centralized exception filter return `{ "success": false, "statusCode": <status>, "message": "<message>", "timestamp": "…", "path": "…" }`; do not bypass it or expose internal error details:

| HTTP | Condition | Message |
|---|---|---|
| 400 | Invalid fields, slot, body shape, unknown keys, query parameters, or revision format | `Please correct the highlighted fields.` |
| 401 | Missing/expired session or account no longer active/verified | `You must sign in to continue.` |
| 409 | Slot revision is stale | `This address changed elsewhere. Reload it before saving again.` |
| 422 | Location is outside the supported fixture | `This location is outside the supported address area.` |
| 503 | Saved-address storage is unavailable | `Saved addresses are temporarily unavailable. Please try again later.` |
| 500 | Unexpected failure | `Unable to complete your request. Please try again later.` |

The UC's optional validation `errors` map is domain detail, but the shared normalized error envelope contains only the fields above. Keep internal validation details out of public error fields unless a separately approved project-wide envelope already explicitly supports them. Do not change the existing `GET /api/v1/checkout/options` contract. Saved-address writes do not renew a session, send email, call an external validation service, or create payment records.

## Prompt B: Frontend UI

**Objective:** Implement the UC-013 billing and shipping address panels inside the existing React/TypeScript/Tailwind Settings page and reconstruct both frozen design nodes.

- Use case: UC-013 — Manage Saved Billing and Shipping Addresses
- Components: independent Billing Address and Shipping Address forms within the existing Settings page
- Technologies: the versions and patterns already declared in `finalsource/fe`
- Frozen Figma dataset: `clicon-v1-2026-09-21`, manifest checksum `sha256:b53a81fbe104e9e58991353a3013d931d3e6c6b5537c9967f6cc3c1e25dff7dd`
- Billing panel: node `493:12498`, 480 × 860
- Shipping panel: node `494:17004`, 480 × 860; render its visible heading as “Shipping Address”
- Provenance review mapping: `docs/00-context/FIGMA-LINK-REVIEW.md`

Reconstruct all visible panel nodes, hierarchy, layout, spacing, Public Sans typography, light borders, orange save actions, labels, fields, selectors, and focusable controls from the frozen snapshot. Preserve the two side-by-side desktop panels within the existing Settings navigation/page. Use the same shared country/region/city fixture for dependent selectors; changing a parent clears incompatible descendants.

Figma sample values are visual examples, not initial customer data. Show the real saved slot values when loaded; for a missing slot show the UC-defined empty form and `No saved billing address.` or `No saved shipping address.` Do not prefill profile location or sample personal data. Preserve the existing profile and password panels. Keep each save action scoped to its own form. Do not add delete, copy-address, payment-card, or address-book page controls. Project-supplement states and checkout actions are specified in Prompts C and D. The frontend skill must meet 100% visible-node coverage and the `>= 0.90` deterministic perceptual-similarity target; do not create or run tests.

## Prompt C: Frontend Logic and API Integration

### Settings page

On Settings entry, resolve the existing session, then load `GET /api/v1/account/addresses` and the existing `GET /api/v1/checkout/options`. Keep separate saved snapshots, revisions, drafts, dirty state, field errors, pending state, and uncertain/conflict state for billing and shipping. A read failure must show retry feedback rather than an empty slot. Location-options failure disables saving until options can be resolved.

Each form submits only its complete address and loaded slot revision to `PUT /api/v1/account/addresses/billing` or `/shipping`. On success, replace only that form's saved/draft values and revision and show its returned success message; preserve the neighboring form and profile drafts. Do not submit, validate, reset, or background-overwrite the other slot. Discard unsaved drafts on reload/navigation and show the existing unsaved-changes notice. Extend the password-change dirty-settings guard to address forms using the exact message: `Save or discard your settings changes first; changing your password will sign you out.` Reload remains the existing discard path.

For a 409, disable saving only for the conflicted slot and offer `Reload this address`. A deliberate reload replaces only that slot's saved snapshot/draft and revision and preserves a dirty neighboring form; never silently overwrite or auto-resubmit a stale write. After a lost or malformed save response, show `We could not confirm the address update. Reload this address before trying again.` Disable that slot until reconciled by GET. A confirmed save followed by failed refresh remains confirmed.

### UC-07 checkout supplement

For a signed-in customer only, load saved addresses for explicit checkout copy actions; do not auto-prefill. Keep guest manual checkout unchanged. When a saved billing slot exists, show `Use saved billing address` and the notice `Replaces the current billing and contact fields.` Copy only the eight address fields into the billing draft and copy the saved billing email/phone into checkout `contact.email`/`contact.phone`. When a saved shipping slot exists, show `Use saved shipping address` and the notice `Replaces the current shipping address; checkout contact details stay unchanged.` Copy only the eight address fields into `shippingAddress` and set `shipToDifferentAddress=true`; do not copy shipping email/phone to checkout contact.

After either explicit copy action, invalidate the current quote and request a fresh quote for the complete current checkout form. Require a separate explicit `PLACE ORDER` action. If checkout uses billing as delivery, preserve UC-07's existing effective-address rule; if separate delivery is already selected, leave its draft unchanged when billing is copied. Disable copy actions during quote placement or unresolved placement outcomes. If authenticated address loading fails, show retry feedback for copy actions while retaining manual checkout input. Ignore responses from an obsolete account/session. After copying, account edits must not mutate the checkout draft, quote, or placed order. Do not alter UC-07 request/quote/order contracts or guest behavior.

## Prompt D: Validation and Error Handling

Enforce client-applicable UC validation before requests: required fields, field lengths, optional-company normalization, email/phone shape, five-digit postal code, supported country/region/city hierarchy, and a loaded nonnegative integer slot revision. Do not call PUT for invalid data. Backend remains authoritative. Keep field-level errors with the affected form and preserve its draft after correctable rejection.

- During reads, saves, reloads, and quote invalidation/creation, show a clear loading state and disable only the affected controls; prevent duplicate saves and quote requests.
- HTTP 400: `Please correct the highlighted fields.` Keep the selected form draft for correction.
- HTTP 401: clear account/address state and route Settings to `/sign-in`; do not replay drafts after login. At checkout disable saved-address actions and clear cached account-address data while preserving deliberate checkout draft values and guest/manual flow.
- HTTP 409: show `This address changed elsewhere. Reload it before saving again.` Disable save for that slot and offer its deliberate reload action.
- HTTP 422: show `This location is outside the supported address area.` Preserve the draft.
- HTTP 503: show `Saved addresses are temporarily unavailable. Please try again later.` Do not present the slot as empty.
- Network read failure: `Unable to connect. Please check your connection and try again.`
- Malformed address read: `Unable to load saved addresses. Please try again.`
- Lost or malformed save response: `We could not confirm the address update. Reload this address before trying again.` Require reconciliation by GET before another save.
- Do not treat a confirmed save followed by failed refresh as rolled back.

Keep billing and shipping drafts, revisions, errors, and pending state independent. Never silently apply later account edits to checkout drafts, change profile/account identity, alter an existing quote/order snapshot, or automatically retry an uncertain mutation. Do not introduce behavior beyond UC-013 and the existing UC-007 contract.
