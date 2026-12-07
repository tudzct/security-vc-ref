---
artifact_type: coding-prompt
status: Draft
uc_id: UC-012
uc_name: Change Password While Signed In
source_use_case: docs/01-inception/use-cases/uc-12-change-password.md
experiment_configuration_artifact: docs/05-experiments/configurations/RQ3-CG-NGUYENCAOTHIEM-LUNA-HIGH-MATCHED-REP1-UC012.json
experiment_configuration_checksum: sha256:936753ed9087433c98002acea389652c6503ecc671cffe3c08af0336eae6db22
generated_at: 2026-12-07T14:52:00.662+07:00
prompt_generation_timing_method: system_timestamp_delta
prompt_generation_started_at: 2026-12-07T14:49:52.501+07:00
prompt_generation_started_epoch_ms: 1796629792501
prompt_generation_ended_at: 2026-12-07T14:52:00.662+07:00
prompt_generation_ended_epoch_ms: 1796629920662
prompt_generation_duration_seconds: 128.161
figma_source: dataset=clicon-v1-2026-09-21; frame=Clicon node 493:12618; node=493:12618; manifest_checksum=sha256:b53a81fbe104e9e58991353a3013d931d3e6c6b5537c9967f6cc3c1e25dff7dd
google_sheets_source: not-applicable
generation_output_root: finalsource/
functional_tests_allowed: false
unresolved_functional_decisions: none; no new persisted structure identified in the reviewed baseline
---

# UC-012 Coding Prompt - Change Password While Signed In

## Generation boundaries

Use the immutable UC-012, this approved A–D prompt, project rules, the activated Figma snapshot, the existing target source conventions, and any later researcher-approved schema record if one becomes applicable. Generate source code only under `finalsource/`. Do not create or run functional tests or test cases. Preserve the UC's behavior, HTTP status, business fields, safe messages, account ownership and session outcomes. Do not add unrelated behavior. Capture generation/repair telemetry and the final source hash through the parent workflow.

## Prompt A: Backend API

**Objective:** Implement the signed-in customer's change-password API and its atomic password/session/recovery-link outcome.

Create `POST /api/v1/auth/change-password` in the existing NestJS auth module. Require the current unexpired browser session for an active, verified account. Reuse the existing session resolution and centralized response/error handling. Do not accept account identity, email, recovery code, query parameters or unknown body keys.

**REQUEST BODY:** Exactly three required string keys: `currentPassword`, `newPassword`, and `confirmPassword`. Preserve values exactly; never trim, normalize or truncate. `currentPassword` is nonempty and at most 72 UTF-8 bytes. `newPassword` is at least 8 Unicode code points and at most 72 UTF-8 bytes, and must differ exactly from `currentPassword`. `confirmPassword` must match `newPassword` exactly and satisfy the same size bounds. Do not impose the new-password minimum on the current credential.

**BUSINESS FLOW:** Resolve the account from the authenticated session. Admit the request against both independent rolling-window budgets before request-field and current-password validation: at most five admitted requests for that account and thirty for the client IP in the preceding fifteen minutes. Authenticated requests count whether fields are valid, the current password is correct, or the request succeeds. Unauthenticated requests return 401 without consuming the account budget. When a budget is exhausted, reject before checking the password; rejected requests must not extend the wait. Return positive whole-second `retryAfterSeconds` for the wait until all applicable budgets allow another request, and send the matching `Retry-After` header. Reuse the existing rate-limit key/event storage where compatible; keep the account and IP budgets independent from sign-in and recovery budgets.

Validate exact request shape and password rules. For a valid request, verify the submitted current password against the account's current credential. Complete credential replacement, invalidation of every existing account session (including the requesting session), and invalidation of all outstanding recovery links as one outcome. A partial outcome must never return success. Keep current-state correctness under concurrent password changes and password recovery: serialize or otherwise condition the update on the credential/session state still being current, so a request authorized by a superseded credential cannot overwrite a later completed change, and two competing requests cannot both succeed with the superseded password. Do not rely on an earlier password check alone. A rejected attempt does not invalidate usable sessions or recovery links.

Do not change primary email, verification, account status, profile values/revision, orders, or browser-scoped cart, wishlist and comparison state. Do not send email, create a new account/session, automatically log in, add password history, expose a password/token, or use account/profile PUT for this operation. Use the existing `customers.sessions_invalidated_at` and recovery-link lifecycle when they satisfy the contract; `GET /api/v1/auth/session` remains unchanged. Do not add a persisted structure unless implementation inspection proves the existing structures cannot satisfy this contract; if that becomes necessary, stop and present a concrete Draft schema proposal before entity or migration edits.

**SUCCESS RESPONSE:** HTTP 200 with the shared success envelope and exact safe message:

```json
{
  "success": true,
  "message": "Password changed successfully. Please sign in.",
  "data": { "requiresSignIn": true }
}
```

**ERROR HANDLING:** Preserve these status, code, safe-message and applicable business-field contracts through the centralized error envelope `{ "success": false, "statusCode": ..., "message": ..., "timestamp": "...", "path": "/api/v1/auth/change-password" }`. Do not expose internal details.

| HTTP | Code | Safe message and applicable fields |
| --- | --- | --- |
| 400 | `VALIDATION_ERROR` | `Please correct the highlighted fields.`; optional `errors` maps request fields to nonempty message arrays. A new password equal to the current password maps to `newPassword: ["Choose a different new password."]`. |
| 400 | `CURRENT_PASSWORD_INCORRECT` | `Current password is incorrect.` |
| 401 | `UNAUTHENTICATED` | `You must sign in to continue.` |
| 429 | `PASSWORD_CHANGE_RATE_LIMITED` | `Too many password-change attempts. Please try again later.` and positive `retryAfterSeconds` matching the `Retry-After` header. |
| 503 | `PASSWORD_CHANGE_UNAVAILABLE` | `Password change is temporarily unavailable. Please try again later.` |
| 500 | `INTERNAL_ERROR` | `Unable to complete your request. Please try again later.` |

Only a completed credential replacement returns success. Return no password, authentication token or replacement session. Keep session-read errors on UC-02's existing endpoint path and contract.

## Prompt B: Frontend UI

**Objective:** Replace the disabled password area on the existing account settings screen with the verified Change Password panel.

- Use Case: `UC-012 - Change Password While Signed In`
- Component: Change Password panel integrated into `AccountSettingsPage`
- Technologies: existing React, TypeScript, React Router and project CSS conventions; do not add Tailwind or dependencies
- Target Figma frame: `Clicon node 493:12618`, desktop 984 × 420
- Frozen Figma dataset/node/checksum: `clicon-v1-2026-09-21 / 493:12618 / sha256:b53a81fbe104e9e58991353a3013d931d3e6c6b5537c9967f6cc3c1e25dff7dd`
- Detailed UI mapping: not required; record any visual inference downstream if one is made
- Required UI elements: uppercase Change Password heading; vertically arranged Current Password, New Password and Confirm Password fields; independent eye controls; orange CHANGE PASSWORD button; concise guidance `At least 8 characters, up to 72 UTF-8 bytes.`

Reconstruct all visible elements from the frozen snapshot: Public Sans, white panel, light `#E4E7E9` borders, dark `#191C1F` text, muted `#77878F` placeholder, orange `#FA8232` button, 44px fields, and the observed spacing and hierarchy. Correct the source-frame spelling `Change Passowrd` to `CHANGE PASSWORD`. Keep the panel inside `/account/settings`; do not create another settings page. Begin with all fields empty and masked. Each accessible eye button toggles only its own field, preserves its value, and never submits. Mask fields again when leaving/resetting the panel. Keep visual-only Figma content visual-only; do not invent navigation or APIs. UC-backed states and feedback may be added using the same hierarchy and tokens. Meet the FE runtime visual gate with 100% visible-node coverage and `>= 0.90` deterministic perceptual similarity.

## Prompt C: Frontend Logic and API Integration

**Objective:** Submit one deliberate password change and implement the UC's confirmed, rejected, expired-session and uncertain outcomes.

Continue the existing `AccountSettingsPage` and auth API-client patterns. Add a typed request/response operation for `POST /api/v1/auth/change-password` using the current browser session. Keep password values separate from the profile draft and `SAVE CHANGES`; the profile save must never submit password fields. If profile edits are unsaved, show `Save your profile changes first; changing your password will sign you out.` and disable password submission until the profile draft is saved or the page is deliberately reloaded to discard it.

Validate client-applicable rules only: exact three fields, current password nonempty and at most 72 UTF-8 bytes, new password at least 8 Unicode code points and at most 72 UTF-8 bytes, different exactly from current, and exact confirmation match with the same size bounds. Count Unicode code points and UTF-8 bytes correctly; do not trim, normalize, truncate or apply unlisted uppercase/digit/symbol/history rules. Keep client validation errors beside the relevant fields without submitting.

Send exactly one API request per deliberate submit and prevent double submission. While pending, disable submission. On confirmed HTTP 200, clear password and authenticated account UI state, navigate to the existing `/sign-in` route, and display `Password changed successfully. Please sign in.` on that page. Do not automatically log in with the new password. On a definitive 401, clear password and displayed account state and navigate to Sign In without claiming success or automatically resubmitting after reauthentication. For validation, incorrect-current-password, rate-limit and definite service rejection, clear all three values after server rejection, present the matching safe feedback, and require re-entry; on 429 honor the reported wait and allow only a deliberate later submission.

For a lost, unreadable or inconclusive change response, clear all password inputs and show `We could not confirm whether your password changed.` Do not claim success, assume rollback, or automatically resend. Check `GET /api/v1/auth/session` once. If it returns 401, navigate to Sign In with `Try your new password. If you cannot sign in, use password recovery.` If it succeeds, remain on Settings with the uncertain-result message; session presence is not proof that the password change did or did not complete. If the session check fails temporarily, keep submission disabled and offer `Check session again`. After a successful session check, the customer may deliberately re-enter every field and attempt a new request or choose password recovery. Never store plaintext passwords for replay. Ignore obsolete async responses after navigation/account changes so they cannot populate another account's form or repeat a mutation.

Provide `Forgot your password?` linking to `/forgot-password`; clear the form on navigation. Recovery codes are not accepted in this panel. Clear password values and visibility state on reload or when leaving the panel. Keep profile and password forms independent.

## Prompt D: Validation and Error Handling

**Objective:** Complete field validation, loading/rate-limit feedback and safe API outcome handling for the password panel.

- Loading: disable all password submission while pending; prevent duplicate pointer or keyboard submissions. Eye controls stay non-submit buttons.
- Client validation: enforce only UC-012 field shape and byte/code-point rules. Highlight fields locally and do not call the API for invalid input. Preserve values for local correction.
- HTTP 400 validation: after server rejection clear all password values, show `Please correct the highlighted fields.`, and place returned field errors at their matching fields.
- HTTP 400 incorrect current password: clear values and show `Current password is incorrect.` near Current Password. Keep the current session usable.
- HTTP 401: clear password and account state and navigate to Sign In. Never treat 401 as an incorrect-current-password result.
- HTTP 429: clear values, display the safe rate-limit message and remaining wait, disable submit until the wait ends, then require manual re-entry and submission. Do not retry automatically.
- Definite HTTP 503/500: clear values and show the documented safe message. Do not claim the password changed.
- Uncertain transport/response: use Prompt C's single session-check flow and exact messages. A session check never proves the outcome of the earlier password change.
- Unsaved profile draft: block password submit and display the specified notice; no combined save.
- Success: clear password/account UI state, navigate to Sign In with the safe success message, and require a new sign-in.

Keep error responses within the centralized safe envelope while preserving UC business fields (`code`, validation `errors`, or `retryAfterSeconds` where applicable). Never expose internal exceptions or credentials. Do not add validation, account behavior, APIs, routes or retry behavior unsupported by UC-012.
