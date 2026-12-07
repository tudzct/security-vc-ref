---
artifact_type: coding-prompt
status: Approved
approval_source: researcher chat approval
schema_decision_artifact: docs/02-construction/implementation/UC-011/schema.json
uc_id: UC-011
uc_name: View and Update Account Profile
source_use_case: docs/01-inception/use-cases/uc-11-manage-account-profile.md
experiment_configuration_artifact: docs/05-experiments/configurations/RQ3-CG-NGUYENCAOTHIEM-LUNA-HIGH-MATCHED-REP1-UC011.json
experiment_configuration_checksum: sha256:ea639161bb8f4c87ab7f08bf8d6f2e599aa404191a472d233fe46854cdbc25b5
generated_at: 2026-12-07T12:31:19.995+07:00
prompt_generation_timing_method: system_timestamp_delta
prompt_generation_started_at: 2026-12-07T12:31:19.129+07:00
prompt_generation_started_epoch_ms: 1796621479130
prompt_generation_ended_at: 2026-12-07T12:31:19.995+07:00
prompt_generation_ended_epoch_ms: 1796621479995
prompt_generation_duration_seconds: 0.865
figma_source: dataset=clicon-v1-2026-09-21; file_key=LEzMSML2K1XeZAxmvNvEYm; frame=Clicon node 478:17305; node=478:17305; manifest_checksum=sha256:b53a81fbe104e9e58991353a3013d931d3e6c6b5537c9967f6cc3c1e25dff7dd; captured_at=2026-09-21T22:30:00+07:00
google_sheets_source: not-applicable
generation_output_root: finalsource/
functional_tests_allowed: false
---

# UC-011 Coding Prompt - View and Update Account Profile

## Generation boundaries

Implement only the immutable UC-011 functional scope and its approved project context. Treat the frozen Figma dataset recorded above as the complete visual source for the settings frame. Generate application source only under `finalsource/`. Preserve the existing Clicon application conventions and shared account/session integration. Do not add unrelated behavior. Do not create or run functional tests or test cases. Record generation and repair telemetry and the final source hash through the parent workflow. Any schema proposal requiring entity or migration edits must be recorded and approved through the researcher's schema gate before those edits.

The account profile is not a delivery address or authentication credential. Do not modify primary email, email verification, password, account status, avatar, billing/shipping addresses, order snapshots, or browser-scoped cart, wishlist, and comparison data. Profile updates do not extend the existing session.

## Prompt A: Backend API

**Objective:** Implement the authenticated profile read and complete profile update endpoints using the existing UC-01 account and UC-02 session integration.

Implement these protected endpoints in the existing NestJS API under `/api/v1`:

- `GET /api/v1/account/profile`: return the current account's profile and the complete supported location fixture.
- `PUT /api/v1/account/profile`: validate and atomically save the complete editable profile for the currently authenticated account.

Use the existing cookie-backed UC-02 session. For each request, resolve the active, verified account from the authenticated session; never select an account from request body identity. Preserve the existing account UUID, normalized primary email, status, verification and canonical `fullName`. The profile extension is not a separate account identity. A missing optional profile extension is represented as revision 0 with nullable optional fields; it is not a 404.

**PUT request body:** Require exactly these top-level keys and reject unknown keys, query parameters, wrong types, and attempted writes to primary email or account status:

```json
{
  "expectedRevision": 0,
  "fullName": "Alex Nguyen",
  "displayName": "Alex",
  "username": null,
  "secondaryEmail": null,
  "phone": "+14155550123",
  "location": {"countryCode": "US", "regionCode": "CA", "postalCode": "94105"}
}
```

Validation and persistence rules:

- `expectedRevision` is a nonnegative JSON integer.
- `fullName` is trimmed, required, and 2–100 Unicode code points, consistent with UC-01.
- `displayName` is null or trimmed text of 1–100 Unicode code points.
- `username` is null or 3–30 ASCII letters, digits, or underscores, preserving case. It is an optional profile label, not a login identifier; uniqueness is not required.
- `secondaryEmail` is null or a trimmed, lowercased valid email of at most 254 characters. It may equal the primary email and never changes identity, verification, sign-in, or recovery behavior.
- `phone` is null or `+` followed by 8–15 ASCII digits, with a nonzero first digit.
- Convert blank optional text inputs to null before submission. `location` is either null or exactly `{ countryCode, regionCode, postalCode }`; the only supported fixture is US/CA with a five-digit ASCII postal code. A partial location is invalid.
- Reject body/query attempts to edit primary email, account ID, status, verification fields, password, avatar, or billing/shipping data.

Compare `expectedRevision` and persist the entire accepted editable field set as one outcome. A stale revision returns 409 without saving any submitted fields. Revision begins at 0 and increments by one per accepted PUT, including an unchanged accepted body. GET and rejected PUT do not advance it. Keep canonical `fullName` consistent with subsequent session reads without changing the original session response schema or expiry. Do not rewrite order/contact snapshots, checkout options, or browser shopping collections.

Both endpoints return HTTP 200 with the same profile schema; the safe messages are `Profile retrieved.` and `Profile updated.`. Apply the approved success envelope `{ "success": true, "message": "...", "data": { ... } }` while preserving the domain payload fields below. `data` contains both `profile` and `locationOptions`:

```json
{
  "profile": {
    "id": "<existing-account-uuid>",
    "revision": 1,
    "fullName": "Alex Nguyen",
    "displayName": "Alex",
    "username": null,
    "email": "customer@example.com",
    "secondaryEmail": null,
    "phone": "+14155550123",
    "location": {"countryCode": "US", "regionCode": "CA", "postalCode": "94105"},
    "avatarUrl": null
  },
  "locationOptions": [{"code": "US", "name": "United States", "regions": [{"code": "CA", "name": "California"}]}]
}
```

All listed profile keys are required. `id` is the existing account UUID, `email` is its normalized primary email, and `avatarUrl` is read-only and null when unavailable. Return location options as the complete declared fixture. Profile location remains distinct from address-book and checkout location data.

Return the specified HTTP statuses and safe messages through the centralized error filter; errors use `{ "success": false, "statusCode": <status>, "message": "<safe message>", "timestamp": "<server-generated ISO 8601 UTC>", "path": "<actual endpoint pathname>" }` with no `data`:

- 400 `VALIDATION_ERROR`: `Please correct the highlighted fields.` Field-specific nonempty `errors` arrays may accompany this response, for example for `location.postalCode`.
- 401 `UNAUTHENTICATED`: `You must sign in to continue.` Use for missing/expired session or an inactive/unverified account.
- 409 `PROFILE_CHANGED`: `Your profile changed elsewhere. Reload it before saving again.`
- 503 `PROFILE_UNAVAILABLE`: `Your profile is temporarily unavailable. Please try again later.`
- 500 `INTERNAL_ERROR`: `Unable to complete your request. Please try again later.`

Do not leak internal error details or bypass the global interceptor/filter. Do not return authentication tokens in JSON or renew a session during profile reads/updates.

## Prompt B: Frontend UI

**Objective:** Implement the Account Setting portion of `/account/settings` in React, TypeScript and Tailwind CSS, integrating the existing account shell and authenticated routing.

- Use Case: UC-011 — View and Update Account Profile
- Component: an account settings page/panel integrated with the existing `/account/dashboard` shell
- Target design: `Clicon node 478:17305`, desktop frame 1920 × 2712
- Frozen visual source: dataset `clicon-v1-2026-09-21`, node `478:17305`, manifest checksum `sha256:b53a81fbe104e9e58991353a3013d931d3e6c6b5537c9967f6cc3c1e25dff7dd`; use the local snapshot referenced by the dataset resolver
- Detailed UI mapping: not required; no UI inference is needed beyond the behavior and placement specified here

Reconstruct all visible nodes/groups from the frozen snapshot, including the shared Clicon shell, account navigation, Account Setting panel, avatar area, two-column fields, location row, save action, and lower Billing Address/Shipping Address integration panels. Match Public Sans, white surfaces, light `#E4E7E9` borders, text colors and orange `#FA8232` action/selected navigation styling. Do not use the Figma sample personal identities or Bangladesh/Dhaka/ZIP values as account data or validation requirements.

Make Settings reachable from the existing account dashboard shell and mark it active on `/account/settings`. Preserve the observed fields and boundaries:

- Read-only avatar or a neutral initials placeholder; no upload interaction.
- Editable `Display name`, `Username`, `Full Name`, `Secondary Email`, `Phone Number`, country/region, state/region, and ZIP code.
- Read-only primary `Email`, with helper text `Email changes are not available here.`
- Username helper text: `Profile label only; sign in with your email.`
- `SAVE CHANGES` applies only to the Account Setting panel.
- Billing/shipping address and password-change areas remain visibly disabled integration panels with `Available in a separate account feature.` Do not render editable forms or active save buttons for them.
- Sidebar destinations already implemented may remain navigable. Order History, Cards & Address, Browsing History, and Log-out remain visibly disabled with scope explanations until their owning use cases exist. Do not infer extra navigation from Figma-only visual controls.
- Use breadcrumb `Home > User Account > Settings` for this route.

UC-required supplementary loading, field-error, dirty, conflict, retry and placeholder states must fit the same hierarchy and design tokens. If a UC-required control/state is absent from the frame, add only the smallest token-consistent UI needed and record that visual inference downstream. The frontend skill must meet 100% visible-node structural coverage and `>= 0.90` deterministic perceptual similarity at its standard viewport.

## Prompt C: Frontend Logic and API Integration

**Objective:** Load, edit, save, and reconcile the profile through the existing API client and session context.

Implement `GET /api/v1/account/profile` and `PUT /api/v1/account/profile` calls through the existing Axios API client with the existing cookie/session behavior. Resolve the UC-02 session before displaying personal data. Maintain a saved profile snapshot, loaded revision, editable draft, loading state, field errors, conflict state, save/reconciliation state, and request identity sufficient to ignore obsolete responses after navigation or session/account changes.

On GET, populate the form only from a valid server response. Keep the primary email as a separate read-only display value; never include it in PUT. Do not populate profile fields with Figma sample identities or treat malformed/missing unknown data as confirmed empty values. For a newly registered account, use the server's revision 0 representation and nullable optional fields.

On user edits, keep changes local. Convert blank optional text fields to null. The country/state selectors use API `locationOptions`; changing or clearing country resets incompatible region and postal code. Submit exactly the complete PUT field set, including the loaded `expectedRevision`. Do not add an address directory or infer values beyond the US/CA fixture.

On a successful PUT, replace saved and draft values with the normalized response, advance the local revision from that response, clear dirty state, and show `Profile updated.` Then update the shared session-facing `fullName` and refresh the session endpoint without renewing it. If that refresh temporarily fails, retain the confirmed profile save and offer session-refresh retry; do not resubmit PUT. A definitive 401 clears account state and navigates to `/sign-in`.

Do not save automatically. Navigating away or reloading discards unsaved edits. While dirty, show `Unsaved changes will be lost if you leave this page.` No extra confirmation modal is required. Provide deliberate `Reload profile` actions for conflict and uncertain-save reconciliation; these actions discard the draft only when the researcher/application user explicitly selects reload and a GET succeeds. A conflict disables saving until reload. After a lost/malformed response or ambiguous server failure, show `We could not confirm your profile update. Reload your profile before trying again.` and disable further saves until GET establishes current state. If reload fails, retain the recovery state and allow manual retry; never automatically replay the old PUT.

For explicit validation/conflict rejection, save no partial fields and preserve the draft for correction or deliberate reconciliation as defined below. Keep profile location/contact fields separate from address-book entries and immutable checkout/order snapshots. Do not merge or rewrite cart, wishlist, comparison, order, address, or session-expiry data.

## Prompt D: Validation and Error Handling

**Objective:** Validate user-correctable input and render precise, safe loading/error/recovery feedback without changing the UC contract.

- Client validation mirrors only the declared format/length/complete-location constraints and is advisory; the server remains authoritative. Do not call PUT when the client knows the input is invalid.
- `fullName`: required after trimming, 2–100 Unicode code points. `displayName`: null or 1–100 trimmed characters. `username`: null or 3–30 ASCII letters/digits/underscores. `secondaryEmail`: null or valid trimmed email up to 254 characters. `phone`: null or plus followed by 8–15 ASCII digits with nonzero first digit. `location`: null or complete US/CA and five ASCII digit ZIP code.
- Keep `SAVE CHANGES` disabled unless the draft differs from the saved snapshot, is valid, and no request is in progress. Prevent duplicate submissions. Show field-specific `VALIDATION_ERROR` messages beside the relevant controls when supplied.
- Missing/expired authentication or ineligible account: clear profile data, clear auth state, and navigate to `/sign-in`; do not retain or replay unsaved values after reauthentication.
- HTTP 400: show `Please correct the highlighted fields.` and available field errors; preserve the current draft.
- HTTP 409: preserve the current draft, show `Your profile changed elsewhere. Reload it before saving again.`, disable saves, and wait for the deliberate `Reload profile` action. Do not overwrite another session or retry the stale PUT automatically.
- HTTP 503: show `Your profile is temporarily unavailable. Please try again later.` with a manual retry path.
- Other explicit server errors: use the centralized safe message; never expose internals. A service outage must not display another account's cached profile.
- Malformed profile response: show `Unable to load your profile. Please try again.` and do not initialize from Figma examples or guessed values.
- Uncertain save result: use the Prompt C reconciliation flow and the exact safe message specified there; do not display an invented connectivity message or automatically resubmit.
- Never show success for email, avatar, address, password, or other out-of-scope changes.

Do not add business behavior beyond UC-011. The existing `/api/v1/auth/session` response schema and eight-hour session lifetime remain unchanged.
