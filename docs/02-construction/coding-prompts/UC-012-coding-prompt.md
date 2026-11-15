---
artifact_type: coding-prompt
status: Approved
approved_by: TungLamLuu
approved_at: 2026-11-14T21:35:19.6604379+07:00
uc_id: UC-012
uc_name: Change Password While Signed In
source_use_case: docs/01-inception/use-cases/uc-12-change-password.md
experiment_configuration_artifact: docs/05-experiments/configurations/CONFIG-RQ3-UC012-20261114-001.json
experiment_configuration_checksum: sha256:ec6742fd0c209bd09ed4cebc9f5b0a126dd4d7c108562844240ee45b25a44702
generated_at: 2026-11-14T21:33:19.864+07:00
prompt_generation_timing_method: system_timestamp_delta
prompt_generation_started_at: 2026-11-14T21:31:41.576+07:00
prompt_generation_started_epoch_ms: 1794666701576
prompt_generation_ended_at: 2026-11-14T21:33:19.864+07:00
prompt_generation_ended_epoch_ms: 1794666799865
prompt_generation_duration_seconds: 98.289
figma_source: clicon-v1-2026-09-21 / Clicon node 493:12618 / node 493:12618 / manifest sha256:0224a22e26e2b91f139ba6656754f7cac75008e6e8a934a4561370ae8e275638
google_sheets_source: not-applicable-to-functional-prompt
generation_output_root: finalsource/
functional_tests_allowed: false
---

# UC-012 Coding Prompt - Change Password While Signed In

## Generation boundaries

Implement only UC-012 from the immutable use case, the approved project rules, the existing UC-01/UC-02/UC-03/UC-11 source baseline, and the activated frozen Figma dataset. Generate source code only under `finalsource/`. Do not create or run functional tests or test cases. Preserve the declared HTTP statuses, business fields, exact safe messages, request ordering, concurrency behavior, and the project-wide success/error envelopes. Do not add email notification, password history, automatic login, a new result page, a combined profile/password save, or unrelated account behavior.

Reuse the existing `customers`, `browser_sessions`, `password_recovery_requests`, `rate_limit_scopes`, and `rate_limit_events` structures. No new table, column, relationship, or migration is required. Keep TypeORM `synchronize` disabled. The existing account profile, primary email, verification/status, profile revision, orders, and browser-scoped shopping collections remain unchanged.

## Prompt A: Backend API

**Objective:** Implement the authenticated password-change endpoint and its complete transactional outcome in the existing NestJS authentication module.

Create `POST /api/v1/auth/change-password` in the existing `AuthController` and `AuthService`. It is protected by the current `clicon_session` browser cookie and must not accept an account ID, email, recovery code, query parameters, or any identity from the body. Reuse the existing centralized success interceptor and exception filter; do not manually construct a competing response envelope.

**Request contract**

Accept JSON with exactly these three required string keys and reject unknown keys, missing values, `null`, nonstrings, or query parameters:

```json
{
  "currentPassword": "PreviousExample123!",
  "newPassword": "NewExample456!",
  "confirmPassword": "NewExample456!"
}
```

Preserve all password strings exactly: no trimming, lowercasing, Unicode normalization, or truncation. `currentPassword` must be nonempty and at most 72 UTF-8 bytes. `newPassword` must contain at least 8 Unicode code points, be at most 72 UTF-8 bytes, and differ exactly from `currentPassword`. `confirmPassword` must match `newPassword` exactly and satisfy the same size bounds. Map field validation failures into the existing structured `errors` object; equality with the current password maps to `newPassword: ["Choose a different new password."]`.

Preserve the observable processing order: resolve an active, verified session first; then admit the endpoint-specific account and IP submission budgets; then validate the exact body; then verify the current password. Because admitted malformed requests count, do not let the global DTO pipe reject this route before admission. Use a narrowly scoped controller/service validation path that still applies `class-validator`-equivalent exact-shape rules after the budgets are recorded.

Admit at most five requests for the authenticated account and thirty for the client IP in the preceding fifteen minutes, using a dedicated `password-change` endpoint group in the existing rate-limit tables. Admitted authenticated requests count whether they later succeed, fail validation, or contain an incorrect current password. An unauthenticated request returns 401 before account admission. If either applicable budget is exhausted, return 429 before checking submitted password values; rejected requests do not extend the window. Return the positive whole-second maximum wait across exhausted budgets as `retryAfterSeconds` and the matching `Retry-After` header.

After admission and validation, execute the credential replacement as one business outcome. In one database transaction, re-resolve and lock the submitted browser session and its customer, require the account to remain active and verified, select the current password hash, compare `currentPassword`, and only then replace the password hash. In the same transaction delete every browser session for the customer, including the requesting session, and delete every outstanding password recovery request. Lock/recheck current state so two competing password changes or a competing recovery cannot both overwrite the credential using a superseded password/session. A rejected request changes no password and does not delete sessions or recovery links.

On success, expire the `clicon_session` cookie in the response and return HTTP 200 with:

```json
{
  "success": true,
  "message": "Password changed successfully. Please sign in.",
  "data": { "requiresSignIn": true }
}
```

Use the shared error envelope `{ success: false, statusCode, code, message, timestamp, path }`, adding `errors` only for validation and `retryAfterSeconds` only for throttling:

- HTTP 400 `VALIDATION_ERROR`: `Please correct the highlighted fields.`
- HTTP 400 `CURRENT_PASSWORD_INCORRECT`: `Current password is incorrect.`
- HTTP 401 `UNAUTHENTICATED`: `You must sign in to continue.`
- HTTP 429 `PASSWORD_CHANGE_RATE_LIMITED`: `Too many password-change attempts. Please try again later.`
- HTTP 503 `PASSWORD_CHANGE_UNAVAILABLE`: `Password change is temporarily unavailable. Please try again later.`
- HTTP 500 `INTERNAL_ERROR`: `Unable to complete your request. Please try again later.`

Ensure the normalized error path is `/api/v1/auth/change-password`. Do not return passwords, password hashes, authentication tokens, or a replacement authenticated session. Update Swagger typing and the existing auth types without adding a new public API beyond this endpoint.

## Prompt B: Frontend UI

**Objective:** Replace only UC-11's disabled Change Password area inside the existing `/account/settings` page with the complete UC-012 panel.

- Use Case: `UC-012 - Change Password While Signed In`
- Component: a focused `ChangePasswordPanel` integrated into `AccountSettingsPage`
- Technologies: React 18, TypeScript, Vite 8, Tailwind CSS 3, React Router 7, Axios, Zustand
- Frozen design: dataset `clicon-v1-2026-09-21`, frame `Clicon node 493:12618`, node `493:12618`, manifest `sha256:0224a22e26e2b91f139ba6656754f7cac75008e6e8a934a4561370ae8e275638`
- Detailed UI mapping: N/A; reconstruct the complete frozen node and record only any necessary inference downstream

Reconstruct every visible node/group from the 984 × 420 desktop frame: white panel, light `#E4E7E9` border, 4px outer radius, 52px heading row, uppercase `CHANGE PASSWORD` heading, three vertically stacked labeled 44px inputs, 16px field-group spacing, 24px panel spacing/padding, independent 20px eye controls, and the orange `#FA8232` uppercase action button. Use Public Sans and the captured gray tokens (`#191C1F`, `#77878F`) consistently. Correct the captured button typo to `CHANGE PASSWORD` as required by the UC.

Render Current Password, New Password with `8+ characters` placeholder, and Confirm Password. Start all fields empty and masked. Each eye control must be an accessible `type="button"`, toggle only its own field, preserve its value, and never submit. Add the UC-required supplements with the smallest token-consistent layout: `At least 8 characters, up to 72 UTF-8 bytes.`, a `Forgot your password?` link to `/forgot-password`, field/request feedback, remaining-wait feedback, uncertain-result actions, and the exact unsaved-profile notice. Preserve the existing account settings/profile form and the still-unimplemented billing/shipping areas; do not create a duplicate settings route or page.

The password action submits only the three password fields. The profile `SAVE CHANGES` action must never include them. When the profile draft is dirty, show `Save your profile changes first; changing your password will sign you out.` and disable password submission until profile changes are saved or a deliberate reload discards them. Leaving or reloading the panel clears password values and restores all fields to masked state.

The frontend implementation must use the frozen dataset as the complete visual contract, achieve 100% visible-node structural coverage, and pass the deterministic runtime visual comparison target of at least `0.90`. Do not invent navigation or APIs for visual-only account sidebar/address elements. Do not create or run tests.

## Prompt C: Frontend Logic and API Integration

**Objective:** Connect the Change Password panel to the new endpoint and implement every declared success, authentication, rate-limit, and uncertain-result transition.

Extend the existing typed auth API client with `changePassword` for `POST /v1/auth/change-password` and the exact three-field payload. Continue to use the shared Axios client and normalized `ApiSuccess`/`ApiError` types. Keep component state for the three inputs, three independent visibility flags, field errors, request feedback, submitting state, retry deadline, and uncertain-result/session-check state.

Implement one deliberate submit at a time. Prevent double-click and keyboard/button overlap from producing duplicate requests. Client validation must run before the request; preserve values for local correction. After any unsuccessful server submission, clear all three password values before re-entry.

On confirmed HTTP 200, require `data.requiresSignIn === true`, then clear password state, clear the Zustand authenticated account state, and navigate with replacement to `/sign-in`, passing `Password changed successfully. Please sign in.` for the existing Sign In page status area. Do not automatically authenticate with the new password.

On HTTP 401, clear password and displayed account state and navigate to `/sign-in` without claiming that the change succeeded and without automatically resubmitting after sign-in. On HTTP 429, clear inputs, use `retryAfterSeconds` to display a positive countdown, disable submission until the deadline, and require manual re-entry and submit after the wait. On `CURRENT_PASSWORD_INCORRECT`, show `Current password is incorrect.` next to Current Password and clear all three values.

For a definite structured rejection, display the returned documented feedback. For a lost, unreadable, or otherwise inconclusive mutation response, clear the inputs and show `We could not confirm whether your password changed.`; do not claim success and do not resend. Call the existing `GET /v1/auth/session` once:

- If it returns 401, clear account state and navigate to Sign In with `Try your new password. If you cannot sign in, use password recovery.`
- If it succeeds, remain on Settings with the uncertain-result message and allow only a deliberate fresh attempt after all values are re-entered.
- If the session check fails temporarily, keep password submission disabled and show `Check session again`; only that explicit control repeats the session read.

Treat neither session absence nor session presence as proof of which password is stored. Cancel/ignore obsolete responses after navigation or account-context changes so they cannot repopulate another account's form or trigger another mutation. Navigating through `Forgot your password?` clears the entire change-password form before routing to `/forgot-password`.

## Prompt D: Validation and Error Handling

**Objective:** Complete exact client validation, submission states, and safe UI handling without broadening the use case.

Validate with Unicode code-point counts and UTF-8 byte counts, not JavaScript UTF-16 length alone. Preserve input text exactly. Enforce only these client rules: current password nonempty and at most 72 UTF-8 bytes; new password at least 8 Unicode code points and at most 72 UTF-8 bytes; confirmation at most 72 UTF-8 bytes and exactly equal to the new password; new password differs exactly from current password. Do not add uppercase, digit, symbol, whitespace-trimming, normalization, or password-history rules. Do not call the API when client validation fails; highlight the relevant fields and retain their values for correction.

While a request is pending, disable the submit button and all actions that could produce another mutation, show a concise progress state, and keep the profile form independent. Disable password submission while profile changes are unsaved, while a rate-limit countdown remains, or while an uncertain result lacks a resolved session check. Field visibility toggles remain non-submit controls.

Map server validation errors only to the named password fields. For unknown structured 4xx errors, show the safe returned message in the panel. For 503 show `Password change is temporarily unavailable. Please try again later.`; for 500 show `Unable to complete your request. Please try again later.`. Network loss, unreadable bodies, timeouts, and other inconclusive outcomes follow Prompt C's uncertain-result flow rather than a generic definite-failure retry. Never retain plaintext passwords for later replay, never automatically retry the mutation, and never infer success from a later session transition.

Preserve the existing global API normalization. The backend remains authoritative for authentication, budget admission, exact request shape, current-password verification, transaction/concurrency behavior, and final state. Capture normal generation, repair, runtime, UI, flow, and complexity evidence through the parent workflow without creating tests or using any post-generation measurement input to shape implementation.
