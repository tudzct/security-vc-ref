---
artifact_type: coding-prompt
status: Approved
uc_id: UC-003
uc_name: Recover Password
source_use_case: docs/01-inception/use-cases/uc-03-recover-password.md
approved_schema_artifact: docs/02-construction/implementation/UC-003/schema.json
experiment_configuration_artifact: docs/05-experiments/configurations/CONFIG-UC003-20261109-003.json
experiment_configuration_checksum: sha256:a07ee8edabb7732957a93bfbcad040b76473337db26c7d6faaf9cbc1b82d5151
generated_at: 2026-11-09T22:43:24.120+07:00
prompt_generation_timing_method: system_timestamp_delta
prompt_generation_started_at: 2026-11-09T22:43:24.120+07:00
prompt_generation_started_epoch_ms: 1794239004120
prompt_generation_ended_at: 2026-11-09T22:45:25.486+07:00
prompt_generation_ended_epoch_ms: 1794239125486
prompt_generation_duration_seconds: 121.366
figma_source: resource/figma-design-dataset/clicon-v1-2026-09-21/manifest.json; nodes 429:9318 and 429:9808; manifest sha256:0224a22e26e2b91f139ba6656754f7cac75008e6e8a934a4561370ae8e275638
google_sheets_source: not-applicable for functional generation
generation_output_root: finalsource/
functional_tests_allowed: false
unresolved_functional_decisions: none
approved_by: TungLamLuu
approved_at: 2026-11-09T22:46:43.3000648+07:00
approval_source: Researcher replied 'duyệt' to the complete Draft Prompt A-D in the active Codex chat.
---

# UC-003 Coding Prompt - Recover Password

## Generation boundaries

Use the immutable UC-003 specification, `PROJECT_CONTEXT.md`, the approved schema record, the frozen Figma dataset, and existing `finalsource/` conventions. Generate or modify source only under `finalsource/`. Do not create or run functional tests or test cases. Permitted verification is limited to linting, TypeScript compilation, production builds, Docker Compose health/reachability checks, and manual smoke inspection required by the parent workflow.

Preserve every approved HTTP status, business field, safe message, navigation outcome, and failure rule. Successful controller results must flow through the existing global success interceptor as `{ success: true, message, data }`. Errors must flow through the centralized filter as `{ success: false, statusCode, message, timestamp, path }`, extended only with UC-defined `code`, field `errors`, or `retryAfterSeconds`; do not handcraft responses to bypass the interceptor/filter. Unknown request properties remain rejected. Do not introduce phone recovery, manual OTP entry, automatic sign-in, a separate success screen, or unrelated account behavior.

Implement against the existing React/NestJS application rather than replacing its architecture. Reuse current account, session, rate-limit, Mailpit, API-client, layout, and error-envelope conventions. Keep TypeORM `synchronize` disabled and implement only the migration approved in `docs/02-construction/implementation/UC-003/schema.json`. Capture generation/repair telemetry and the terminal source hash through the parent workflow.

## Prompt A: Backend API

**Objective:** Implement the complete public email-only password-recovery backend in NestJS 11, TypeScript, TypeORM 0.3/MySQL, `class-validator`, Swagger, bcrypt, the existing Mailpit integration, and the existing centralized response/error infrastructure.

Create these public JSON endpoints in the existing authentication module:

- `POST /api/v1/auth/forgot-password` in `AuthController`, with HTTP 202 on every syntactically valid, admitted request regardless of whether the email identifies an eligible account.
- `POST /api/v1/auth/reset-password` in `AuthController`, with HTTP 200 only after the password replacement, recovery invalidation, and session invalidation have all completed.

Both endpoints require `Content-Type: application/json`, use the existing JSON-content guard, reject unknown body properties, and do not require an authenticated session.

### Request DTOs

Add a forgot-password DTO with exactly:

```json
{ "email": "student@example.com" }
```

Normalize email exactly like UC-01: trim surrounding whitespace, lowercase for identity comparison, require a valid email address, and enforce a maximum of 254 characters.

Add a reset-password DTO with exactly:

```json
{
  "recoveryCode": "example-code-from-email-link",
  "password": "NewExamplePass123!",
  "confirmPassword": "NewExamplePass123!"
}
```

Require a nonempty `recoveryCode`. Preserve `password` and `confirmPassword` exactly; do not trim or transform them. Enforce the shared account policy of at least 8 Unicode code points and at most 72 UTF-8 bytes, and require exact confirmation equality. Do not accept email, customer ID, current password, or any alternative account selector in the reset body.

### Persistence and migration

Implement the approved `PasswordRecoveryRequestEntity` and one forward/rollback migration for `password_recovery_requests` exactly as recorded in the Approved schema artifact:

- UUID-compatible `CHAR(36)` primary key `id`.
- `customer_id CHAR(36)` with one current row per customer, the approved unique/index names, and `ON DELETE CASCADE` to `customers.id` without TypeORM write cascade.
- unique `code_digest BINARY(32)`; never persist the plain recovery code or URL.
- `issued_at`, `expires_at`, `created_at`, and `updated_at` as approved `DATETIME(3)` values/defaults, with the approved expiry index.
- no recovery-history, delivery-log, password-history, or reset-attempt table.

Register the entity through the existing auth module. Reuse the current `customers`, `browser_sessions`, `rate_limit_scopes`, and `rate_limit_events` structures without altering their columns.

### Forgot-password service flow

Implement the operation in `AuthService` or a focused service inside the existing auth module, using existing repository and transaction conventions:

1. Apply the existing observable auth rate-limit mechanism to the client IP and normalized email under recovery-specific endpoint groups. Preserve the UC response contract: a rejected request returns HTTP 429, `code: RATE_LIMIT_EXCEEDED`, the exact safe message, a positive integer `retryAfterSeconds`, and a matching `Retry-After` header. Keep counter mechanics internal and consistent with the existing `RateLimitService` rather than creating a second limiter.
2. Look up the customer without revealing the lookup result. Only a customer whose status is `ACTIVE` and whose `emailVerifiedAt` is present is eligible.
3. For an unknown, pending-only, inactive, or unverified identity, perform no account mutation and send no recovery email, but return the same HTTP 202 body as for an eligible identity.
4. For an eligible customer, create a new opaque recovery credential for a 15-minute lifetime. Persist only its approved 32-byte deterministic digest. In a transaction, replace the customer's current recovery row so every earlier link becomes unusable. Reading/opening the link must not consume it or renew expiry.
5. Send a Mailpit email containing the configured frontend link `/reset-password?code=<recoveryCode>`. State that the link expires 15 minutes after issuance and that the customer must request another link if it is no longer usable. Do not reuse the UC-01 six-digit verification-code flow or its resend endpoint.
6. HTTP 202 means the request was accepted for processing, not that delivery was proved. Do not return the code, link, request ID, account-existence flag, or eligibility state.
7. If request acceptance is generally unavailable, return HTTP 503 `RECOVERY_SERVICE_UNAVAILABLE` without making public status depend on one recipient's eligibility or delivery result. Unexpected failures return HTTP 500 `INTERNAL_ERROR`.

Return the controller/service result that the global interceptor normalizes to:

```json
{
  "success": true,
  "message": "If an eligible account exists, you will receive password recovery instructions by email.",
  "data": { "status": "REQUEST_ACCEPTED" }
}
```

### Reset-password service flow

1. Apply the existing rate-limit mechanism to the client IP and submitted recovery credential under recovery-reset endpoint groups, with the same documented HTTP 429 body/header semantics.
2. Resolve the recovery row by its digest and lock the relevant recovery/customer rows for the state-changing operation. The credential itself determines the customer; do not accept a caller-selected account.
3. If no current row matches, or the link is incorrect, unknown, superseded, already used, or belongs to an account that is no longer active and verified, return HTTP 400 `INVALID_RECOVERY_LINK` without changing a password.
4. If a known otherwise eligible row is at or past `expires_at`, return HTTP 410 `RECOVERY_LINK_EXPIRED`; no password or session changes occur. The expired row may be hard-deleted according to the approved lifecycle.
5. Hash the validated new password using the existing customer-password compatibility settings.
6. In one transaction, update only the owning customer's `password_hash`, delete that customer's recovery row so the current and every outstanding link is unusable, and delete all `browser_sessions` rows for that customer. Report success only when the whole transaction completes.
7. A DTO/field validation failure must not consume an otherwise valid link. The same link can complete the password change only once.

Return the controller/service result that the global interceptor normalizes to:

```json
{
  "success": true,
  "message": "Password reset successfully. Please sign in.",
  "data": { "status": "PASSWORD_RESET" }
}
```

Return no token or session.

### Backend error contract

Preserve these exact public results and safe messages:

- HTTP 400 `VALIDATION_ERROR`: `Please correct the highlighted fields.` Include field `errors` when applicable.
- HTTP 400 `INVALID_RECOVERY_LINK`: `This recovery link is invalid or no longer available. Please request a new link.`
- HTTP 410 `RECOVERY_LINK_EXPIRED`: `This recovery link has expired. Please request a new link.`
- HTTP 415 `UNSUPPORTED_MEDIA_TYPE`: `Use application/json for this request.`
- HTTP 429 `RATE_LIMIT_EXCEEDED`: `Too many recovery attempts. Please try again later.` Include `retryAfterSeconds` and matching `Retry-After`.
- HTTP 503 `RECOVERY_SERVICE_UNAVAILABLE`: `Password recovery is temporarily unavailable. Please try again later.`
- HTTP 500 `INTERNAL_ERROR`: `Unable to complete your request. Please try again later.`

Generate the actual UTC timestamp at response time and use the endpoint pathname without its query string. Add accurate Swagger operation/response metadata without changing runtime behavior.

## Prompt B: Frontend UI

**Objective:** Replace the temporary recovery shell with the two complete Clicon password-recovery pages using React 18, TypeScript, Vite 8, Tailwind CSS 3, React Router 7, Axios, and the existing layout/component conventions.

- Use case: `UC-003 - Recover Password`
- Components/pages: `ForgotPasswordPage` and `ResetPasswordPage`
- Routes: `/forgot-password` and `/reset-password`, both supporting direct navigation/reload
- Frozen dataset: `clicon-v1-2026-09-21`
- Frames: `17_Forget Password` node `429:9318` at 1920 × 1436 and `18_Reset Password` node `429:9808` at 1920 × 1364
- Manifest checksum: `sha256:0224a22e26e2b91f139ba6656754f7cac75008e6e8a934a4561370ae8e275638`
- Detailed UI mapping: N/A; reconstruct directly from the frozen node screenshots, metadata, design context, and asset maps

Treat the frozen dataset as the complete desktop visual contract. Reconstruct every visible header, navigation, breadcrumb, card, footer, text, icon, divider, and spacing group for both frames, while reusing the existing shared application shell where it already matches. Preserve Public Sans typography and the resolved Clicon palette, including `#1B6392`, `#FA8232`, `#2DA5F3`, `#191C1F`, `#5F6C72`, `#77878F`, `#E4E7E9`, `#F2F4F5`, and the dark footer tones. Use the bundled local dataset assets; do not depend on expired remote asset URLs.

The centered cards use a 360 px content width, 32 px padding, 4 px outer radius, the captured border/shadow, 24 px vertical grouping, 44 px fields, and 48 px orange primary actions. Preserve the desktop header/footer and breadcrumb sequences shown in each frame. Figma-only shell controls remain visual-only unless existing application behavior already owns them; do not invent routes or APIs.

### Forget Password page

Render:

- Heading `Forget Password`.
- Project-approved description `Enter the email address associated with your Clicon account.` instead of the source frame's phone-inclusive text.
- One labeled `Email Address` input bound to `email`.
- Orange uppercase `SEND CODE` button with its arrow icon.
- `Already have account? Sign In` linking to `/sign-in`.
- `Don't have account? Sign Up` linking to `/sign-up`.
- The visible divider and `You may contact Customer Service for help restoring access to your account.` text; do not infer a click action from color alone.
- Acceptance, field-validation, form-error, connection/uncertain-outcome, loading, and throttled states inside the existing card without adding a screen.

### Reset Password page

Render:

- Heading `Reset Password`.
- Project-approved description `Enter and confirm your new password.` instead of the placeholder paragraph in Figma.
- Labeled `Password` input with placeholder `8+ characters`.
- Labeled `Confirm Password` input.
- Two independent eye controls. Each toggles only its associated field, preserves the value, and uses `type="button"` so it never submits.
- Orange uppercase `RESET PASSWORD` button with its arrow icon.
- Missing/invalid/expired-link feedback and a visible `Request a new link` navigation to `/forgot-password` inside the card as a minimal token-consistent UC supplement.

Associate every label and error message with its input, preserve keyboard submission, show visible focus states, and provide meaningful accessible names for icon buttons. Do not add a code input, phone field, resend control, success page, or automatic transition from the email form to the reset form.

The frontend implementation must complete the parent runtime visual gate with 100% visible-node structural coverage and deterministic perceptual similarity `>= 0.90` at the reference desktop viewports. Do not create or run tests.

## Prompt C: Frontend Logic and API Integration

**Objective:** Connect both recovery pages to typed API helpers through the existing Axios client and implement the two successful flows without adding business behavior.

Extend `finalsource/fe/src/api/auth.ts` with typed request/result helpers for:

- `requestPasswordRecovery({ email })` → `POST /v1/auth/forgot-password`, consuming `ApiSuccess<{ status: 'REQUEST_ACCEPTED' }>`.
- `resetPassword({ recoveryCode, password, confirmPassword })` → `POST /v1/auth/reset-password`, consuming `ApiSuccess<{ status: 'PASSWORD_RESET' }>`.

Continue using the shared `toUiApiError` shape for `code`, `message`, `errors`, `retryAfterSeconds`, and `statusCode`.

### Forgot Password state and success

Maintain `email`, `isSubmitting`, `fieldErrors`, `formError`, acceptance feedback, uncertain-outcome feedback, and a retry deadline/countdown. On valid submit, call the forgot-password helper once. For confirmed HTTP 202:

1. Keep the user on `/forgot-password`.
2. Display exactly `If an eligible account exists, you will receive password recovery instructions by email.` inside the card.
3. Do not clear the meaning of the accepted request, fabricate a code, claim delivery, or navigate to Reset Password.

The real Mailpit email link independently opens `/reset-password?code=<recoveryCode>`.

### Reset Password state and success

Register `/reset-password` in the existing router. Maintain the URL-derived `recoveryCode`, `password`, `confirmPassword`, independent visibility flags, `isSubmitting`, field errors, form error, uncertain-outcome feedback, and retry deadline/countdown.

Read all `code` query values on direct entry and reload. Accept exactly one nonempty value. If it is absent, empty, or repeated ambiguously, display `Open the password recovery link from your email.`, show `Request a new link`, and do not call the API. Possession of a URL value does not let the frontend declare the link valid; only the reset response decides completion.

On a valid submission call the reset helper exactly once with the URL code and the two password values. For confirmed HTTP 200:

1. Clear both password fields and all local recovery state.
2. Clear the current Zustand authenticated state because the backend ended all account sessions.
3. Navigate to `/sign-in` without retaining the reset query.
4. Display `Password reset successfully. Please sign in.` on the Sign In page using router state or the existing one-time feedback pattern.
5. Do not automatically sign the user in and do not retain a token/session from the reset operation.

Do not automatically replay either POST after an error, timeout, reload, or uncertain response.

## Prompt D: Validation and Error Handling

**Objective:** Complete client validation, loading/throttling behavior, documented recovery states, and safe failure handling for both pages.

### Client validation

- Forgot Password: trim/lowercase the email for submission; require a nonempty syntactically valid email no longer than 254 characters. Show feedback beneath `Email Address` and do not call the API on invalid input.
- Reset Password: require exactly one nonempty URL `code`; require password and confirmation; enforce at least 8 Unicode code points and at most 72 UTF-8 bytes; require exact equality. Do not transform passwords. Show mismatch beneath `Confirm Password` and do not call the API on invalid input.
- Map server `errors` by exact request field names. Link errors are form-level because there is no visible code input.

### Loading and throttling

Disable the affected submit button during an active request, show an in-control loading indication that preserves the card geometry, and prevent duplicate submission. For HTTP 429, retain the current form state, compute the retry deadline from the positive `retryAfterSeconds`, display the safe message/countdown, and keep submission disabled until the delay expires. Permit a manual retry afterward; never automatically resend or resubmit.

### Documented API failures

- Display validation field errors and the exact safe message for HTTP 400 `VALIDATION_ERROR`.
- For `INVALID_RECOVERY_LINK`, display the exact message at form level and show `Request a new link`.
- For `RECOVERY_LINK_EXPIRED`, display the exact message and link to `/forgot-password`.
- For HTTP 415, 429, 503, and 500, display the server's documented safe `message` inside the current card without navigating or claiming success.
- Preserve the email after forgot-password failure.
- After an unsuccessful reset submission, clear both password inputs. An ordinary correctable validation error does not itself declare the link expired or consume it.

### No response, malformed response, and uncertain outcome

For a definite connection failure before a result is known, show `Unable to connect. Please check your connection and try again.` For an uncertain forgot-password outcome, remain on the page and tell the user to check the inbox before requesting again; do not repeat the request. For an uncertain reset outcome, clear both passwords and display exactly `We could not confirm the result. Try signing in with your new password, or request a new recovery link.` with links to `/sign-in` and `/forgot-password`; do not repeat the reset. A later used-link rejection is not proof that this browser completed the earlier reset.

For an unexpected or malformed response, show `Unable to complete your request. Please try again later.` and do not trigger success navigation. Never interpret HTTP 202 as confirmed email delivery or password completion, and never interpret HTTP 200 password reset as successful sign-in.
