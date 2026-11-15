---
artifact_type: coding-prompt
status: Approved
uc_id: UC-013
uc_name: Manage Saved Billing and Shipping Addresses
source_use_case: docs/01-inception/use-cases/uc-13-manage-saved-addresses.md
experiment_configuration_artifact: docs/05-experiments/configurations/CONFIG-RQ3-UC013-20261115-001.json
experiment_configuration_checksum: sha256:4618f2914098f661ff8e358ae5655d1d785dd7e244296546c746167021fe6ee8
database_schema_artifact: docs/02-construction/implementation/UC-013/schema.json
database_schema_status: Approved
generated_at: 2026-11-15T09:31:34.293+07:00
prompt_generation_timing_method: system_timestamp_delta
prompt_generation_started_at: 2026-11-15T09:31:34.293+07:00
prompt_generation_started_epoch_ms: 1794709894294
prompt_generation_ended_at: 2026-11-15T09:32:58.618+07:00
prompt_generation_ended_epoch_ms: 1794709978619
prompt_generation_duration_seconds: 84.325
figma_source: clicon-v1-2026-09-21 / nodes 493:12498 (Billing Address) and 494:17004 (Shipping Address) / manifest sha256:0224a22e26e2b91f139ba6656754f7cac75008e6e8a934a4561370ae8e275638
google_sheets_source: not-applicable-to-functional-prompt
generation_output_root: finalsource/
functional_tests_allowed: false
approved_at: 2026-11-15T09:36:44.054+07:00
approved_by: TungLamLuu
unresolved_functional_decisions: []
---

# UC-013 Coding Prompt - Manage Saved Billing and Shipping Addresses

## Generation boundaries

Implement only the approved immutable UC-013 behavior in the existing Clicon application. Use the existing React 18/TypeScript/Vite 8/Tailwind frontend and NestJS 11/TypeORM/MySQL backend conventions. Generate source only under `finalsource/`. Do not create or run functional tests or test cases. Preserve the existing profile, password, checkout, cart, quote, order, authentication, centralized success interceptor, and centralized error filter behavior except for the explicit UC-013 integrations below.

Do not mutate entities or migrations until `docs/02-construction/implementation/UC-013/schema.json` is Approved. Keep TypeORM `synchronize: false`. Preserve UC HTTP statuses, business fields, codes, and safe messages. Successful service/controller results must be normalized globally as `{ success: true, message, data }`; errors must flow through the centralized filter as `{ success: false, statusCode, code, message, timestamp, path }`, with optional `errors` only for validation failures. Do not bypass those shared mechanisms.

## Prompt A: Backend API

**Objective:** Add authenticated saved-address read/save operations with independent slot revisions, complete validation, atomic persistence, and reuse of the existing checkout location fixture.

Extend the existing account feature rather than creating a parallel account system:

- `GET /api/v1/account/addresses` reads both address slots for the current browser session.
- `PUT /api/v1/account/addresses/:type` replaces exactly one complete slot. `type` is exactly `billing` or `shipping`.
- Reuse `GET /api/v1/checkout/options` unchanged for country/region/city options; extend its existing fixture only as needed to expose the already-approved `US > CA > SAN_FRANCISCO | LOS_ANGELES` hierarchy without changing its current delivery/payment/pricing contract.

Both account endpoints are protected by the existing `clicon_session` browser session. Resolve only the active, verified customer represented by that session. Missing/expired sessions and inactive or unverified accounts return HTTP 401, code `UNAUTHENTICATED`, message `You must sign in to continue.` Reads and saves do not renew the eight-hour session.

Reject unknown query parameters and unknown body keys. GET accepts no body or query. PUT accepts no query and this exact body shape:

```json
{
  "expectedRevision": 0,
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

All keys are required. `expectedRevision` is a nonnegative JSON integer for the selected slot. `address` must be a non-null object. Trim strings; lowercase email; normalize blank optional company to null. Enforce: first/last name 1–100 Unicode code points, company null or 1–100, address line 1–200, location codes 1–40 uppercase ASCII letters/underscores, postal code exactly five ASCII digits, valid email at most 254 characters, and phone `+` followed by 8–15 ASCII digits with a nonzero first digit. The complete location must match `US > CA > SAN_FRANCISCO | LOS_ANGELES`.

Implement the Approved schema contract as a dedicated account-owned address entity/table with a unique `(customer_id, address_type)` slot. A missing row maps to revision 0/address null. In one transaction, lock or conditionally write only the requested slot: insert revision 1 only when `expectedRevision` is 0 and the slot is absent; otherwise update only when the stored revision equals `expectedRevision`, then increment it by one. Concurrent creation/update must never overwrite a newer slot. Saving billing must not lock, validate, submit, reset, or advance shipping, and vice versa. Do not merge saved addresses into the profile entity, profile revision, checkout quote, or order snapshot.

GET returns HTTP 200, message `Saved addresses retrieved.`, with this domain data:

```json
{
  "billing": { "revision": 1, "address": { "firstName": "Alex", "lastName": "Nguyen", "company": null, "addressLine": "123 Example Street", "countryCode": "US", "regionCode": "CA", "cityCode": "SAN_FRANCISCO", "postalCode": "94105", "email": "customer@example.com", "phone": "+14155550123" } },
  "shipping": { "revision": 0, "address": null }
}
```

PUT returns HTTP 200, message `Billing address saved.` or `Shipping address saved.`, with domain data `{ type, revision, address }` for only the saved slot. The global interceptor wraps those domain objects in the shared success envelope.

Map failures exactly:

- HTTP 400 `VALIDATION_ERROR`: `Please correct the highlighted fields.` Optional `errors` maps request paths such as `address.postalCode` or `expectedRevision` to nonempty message arrays.
- HTTP 401 `UNAUTHENTICATED`: `You must sign in to continue.`
- HTTP 409 `ADDRESS_CHANGED`: `This address changed elsewhere. Reload it before saving again.`
- HTTP 422 `ADDRESS_LOCATION_UNSUPPORTED`: `This location is outside the supported address area.`
- HTTP 503 `ADDRESS_SERVICE_UNAVAILABLE`: `Saved addresses are temporarily unavailable. Please try again later.`
- HTTP 500 `INTERNAL_ERROR`: `Unable to complete your request. Please try again later.`

Reads, rejected saves, malformed responses, and unknown transport outcomes must not advance a revision. A confirmed save persists even if a later frontend refresh fails. Saved contact email never changes the login identity or verification state. No address-provider call, email, payment-card record, delete operation, multiple-address book, automatic checkout mutation, or order mutation is introduced.

## Prompt B: Frontend UI

**Objective:** Replace the disabled Billing Address and Shipping Address placeholders inside the existing `/account/settings` page and add the two explicitly required saved-address actions to the existing checkout page.

- Use case: UC-013 - Manage Saved Billing and Shipping Addresses.
- Primary component area: `AccountSettingsPage` plus reusable account address form components; supplement the existing `CheckoutPage` without replacing it.
- Frozen design dataset: `clicon-v1-2026-09-21`.
- Nodes: `493:12498` Billing Address and `494:17004` Shipping Address.
- Manifest checksum: `sha256:0224a22e26e2b91f139ba6656754f7cac75008e6e8a934a4561370ae8e275638`.
- Local evidence: `resource/figma-design-dataset/clicon-v1-2026-09-21/nodes/493-12498/` and `resource/figma-design-dataset/clicon-v1-2026-09-21/nodes/494-17004/`.
- Detailed UI mapping: N/A; reconstruct both complete frozen nodes and record only any necessary visual inference downstream.

Render two independent forms side by side on desktop and stacked on smaller viewports, while retaining the existing Settings navigation, Account Setting profile panel, and Change Password panel. Each address panel has its own uppercase heading, first/last name row, optional company, address, country, region/state, city, zip code, email, phone, feedback, and orange `SAVE CHANGES` action. Preserve Public Sans, white panels, `#E4E7E9` borders, compact 2–4 px radii, `#191C1F` text, `#475156` input text, `#929FA5` placeholder text, and `#FA8232` actions. Treat the frozen nodes as the complete visual contract and achieve 100% visible-node structural coverage with deterministic perceptual similarity `>= 0.90` during the later runtime visual gate.

Never render the Figma sample names, Bangladesh/Dhaka, sample email, phone, or address as customer data. Populate actual saved values. A missing slot renders an empty form and the exact notice `No saved billing address.` or `No saved shipping address.` Empty states begin at revision 0. Each panel owns its loading, validation, pending, success, conflict, and uncertain-outcome display; one panel must remain usable and preserve its dirty draft when the other panel changes state.

Keep UC-11 profile and UC-12 password submissions independent. Extend the existing dirty-settings guard so any dirty profile or address form blocks password change and shows `Save or discard your settings changes first; changing your password will sign you out.` Add the existing leave/reload unsaved-changes protection when any profile or address draft is dirty. Do not add delete, copy-billing-to-shipping, address cards, default selection, stored payment cards, a new address page, or invented navigation.

At checkout, add only these signed-in supplements near the existing billing/shipping sections:

- `Use saved billing address`, enabled only when a saved billing slot exists, with helper text `Replaces the current billing and contact fields.`
- `Use saved shipping address`, enabled only when a saved shipping slot exists, with helper text `Replaces the current shipping address; checkout contact details stay unchanged.`

These controls are functional UC additions absent from the checkout Figma frame; place them minimally using the current checkout hierarchy and tokens and record the inference downstream. Do not disturb guest manual checkout or existing quote/order UI.

## Prompt C: Frontend Logic and API Integration

**Objective:** Integrate saved-address APIs into Settings and checkout with independent state, deliberate copy semantics, quote invalidation, and stale-response protection.

Add typed API functions and envelope validation for `GET /v1/account/addresses` and `PUT /v1/account/addresses/:type`. Reuse the existing HTTP client and `GET /v1/checkout/options`. Do not create a second location source.

On Settings entry, resolve the session, then load profile, saved addresses, and checkout location options without treating an address read failure as two empty slots. Maintain per-slot saved snapshot, revision, editable draft, field errors, dirty flag, loading/save status, success notice, conflict state, and reconciliation state. Ignore obsolete responses after account/session changes or component cleanup.

Submit exactly one complete slot and its loaded revision. On HTTP 200, validate the normalized envelope and returned `{ type, revision, address }`, then replace only that slot's saved snapshot/draft/revision and show its success message. Preserve the neighboring address draft and profile draft. Changing country clears incompatible region and city; changing region clears incompatible city. Enable a save only when that slot is loaded, dirty, complete, client-valid, location options are resolved, no request is pending, and no conflict/uncertain outcome requires reconciliation.

For HTTP 409, disable only that slot's save and offer `Reload this address`. The deliberate reload may call the combined GET but must replace only the requested conflicted slot; preserve any unsaved neighbor draft. For a lost/malformed PUT response, show `We could not confirm the address update. Reload this address before trying again.` and require a fresh read before another save decision. Never automatically replay a mutation.

At checkout, request saved addresses only after an authenticated session is established. If the session ends, clear cached account-address data and disable the saved-address actions while leaving the existing manual guest flow intact. Deliberately copied draft values may remain ordinary checkout input, not a live account record.

`Use saved billing address` copies only firstName, lastName, company, addressLine, countryCode, regionCode, cityCode, and postalCode into the billing draft; it also replaces checkout contact email/phone from the saved billing record. `Use saved shipping address` copies those same eight address fields into the shipping draft, sets `shipToDifferentAddress=true`, and does not copy shipping email/phone into the order contact. After either action, invalidate any existing quote and use the existing quote flow to obtain a new quote only when the current form is complete. A new explicit `PLACE ORDER` action remains required.

Copied values are checkout draft snapshots. Later account edits do not overwrite them, and checkout edits do not update saved addresses. Do not copy the ten-field saved-address object directly into the quote request. Do not alter placed orders, browser cart ownership, quote/order snapshots, primary email, account verification, or tracking behavior. Disable address-copy actions during placement and while an uncertain placement is being reconciled.

## Prompt D: Validation and Error Handling

**Objective:** Complete client validation, independent loading states, safe error presentation, and recovery behavior without introducing extra business rules.

Apply the UC field rules before each address save: trimmed first/last name 1–100 Unicode code points, company blank or 1–100, address line 1–200, supported dependent location, five ASCII postal digits, valid email up to 254 characters, and phone in `+[8–15 digits]` form. Display server `errors` beside the matching field. Do not call PUT for an invalid or incomplete draft. Required blanks are validation errors, not delete requests.

While one slot is saving, disable only its controls and button, show a clear `SAVING…` state, and prevent duplicate submissions. Keep the other slot and profile usable unless their own state blocks them. When address/options loading fails, show retry feedback and do not present failure as confirmed missing data. Location-options failure disables address saves until the choices resolve.

Handle exact states/messages:

- Network failure before a confirmed response: `Unable to connect. Please check your connection and try again.` For a PUT, treat the outcome as uncertain and require reload before retry.
- Malformed address read: `Unable to load saved addresses. Please try again.`
- HTTP 400: retain the affected draft and show mapped validation errors plus `Please correct the highlighted fields.`
- HTTP 401 in Settings: clear session/profile/address state and navigate to `/sign-in`; do not replay drafts after login.
- HTTP 401 at checkout: clear cached saved-address state and disable its copy actions; preserve the manual guest flow.
- HTTP 409: show `This address changed elsewhere. Reload it before saving again.` and the deliberate per-slot reload action.
- HTTP 422: retain the draft and show `This location is outside the supported address area.`
- HTTP 503: show `Saved addresses are temporarily unavailable. Please try again later.` without converting slots to null.
- HTTP 500: show `Unable to complete your request. Please try again later.`

Success feedback confirms only the selected saved-address mutation. A confirmed PUT followed by a failed refresh remains confirmed. Navigation/reload discards unsaved drafts only after the existing browser warning behavior. Do not create tests or test cases.
