---
artifact_type: coding-prompt
status: Approved
uc_id: UC-003
uc_name: Recover Password
source_use_case: docs/01-inception/use-cases/uc-03-recover-password.md
experiment_configuration_artifact: docs/05-experiments/configurations/RQ3-UC003-MATCHED-LUNA-MEDIUM-REP1.json
experiment_configuration_checksum: sha256:2ca24a75330ba83da22119306c34661f107d6d96695e90062dc6df485a73d4f6
schema_artifact: docs/02-construction/implementation/UC-003/schema.json
schema_status: Approved
approved_at: 2026-12-04T16:54:09.209188+07:00
approval_source: researcher explicit approval in conversation
generated_at: 2026-12-04T16:45:55+07:00
prompt_generation_timing_method: system_timestamp_delta
prompt_generation_started_at: 2026-12-04T16:45:55.308+07:00
prompt_generation_started_epoch_ms: 1796377555308
prompt_generation_ended_at: 2026-12-04T16:46:55.246+07:00
prompt_generation_ended_epoch_ms: 1796377615247
prompt_generation_duration_seconds: 59.939
figma_source: dataset=clicon-v1-2026-09-21; nodes=429:9318 (17_Forget Password), 429:9808 (18_Reset Password); manifest_checksum=sha256:b53a81fbe104e9e58991353a3013d931d3e6c6b5537c9967f6cc3c1e25dff7dd
google_sheets_source: not-applicable
generation_output_root: finalsource/
functional_tests_allowed: false
researcher_approved_error_contract: Preserve UC safe error fields code, validation errors, and retryAfterSeconds alongside the centralized error envelope.
---

# UC-003 Coding Prompt - Recover Password

## Generation boundaries

Use the approved immutable Clicon use case, project rules, the approved schema record, the frozen Figma dataset, and existing source conventions. Generate source code only under `finalsource/`. Do not create or run functional tests or test cases. Preserve UC behavior, HTTP statuses, business fields and safe messages. Do not add unrelated behavior. Capture initial generation/repair telemetry and the final source hash through the parent workflow. The security resource and security findings are outside the source-generation and repair inputs.

## Prompt A: Backend API

**Objective:** Implement email-only recovery request and one-time password reset using the shared customer account, response normalization and approved schema.

Implement these public endpoints in the existing NestJS auth module:

- `POST /api/v1/auth/forgot-password`, body `{ "email": string }`, returns HTTP 202 for every syntactically valid, admitted identity request.
- `POST /api/v1/auth/reset-password`, body `{ "recoveryCode": string, "password": string, "confirmPassword": string }`, returns HTTP 200 only after the password and required account/session outcomes complete.

Reject unknown request properties. Apply UC-01 email identity normalization (trim surrounding whitespace and lowercase for identity comparison), valid email syntax and maximum 254 characters. Preserve the password exactly; require at least 8 Unicode code points and at most 72 UTF-8 bytes, and require exact password confirmation. Recovery must not create accounts, activate pending registrations, change identity, accept an email/customer ID to select the reset account, or return an authentication token.

For an eligible active, verified customer, issue an email link to the configured frontend `/reset-password?code=<recoveryCode>` route through the existing Mailpit email environment. The link expires 15 minutes after issuance; opening or refreshing it does not extend expiry or consume it. A newly issued link replaces earlier links for that customer. Unknown, pending-only, inactive or unverified identities receive the same HTTP 202 acceptance result and no recovery email. Request rate limits apply to both operations using the existing rate-limit subsystem. Return the specified HTTP 429, `Retry-After` and retry delay. HTTP 503 indicates general request-acceptance service unavailability; do not make public status depend on a recipient's eligibility or delivery result.

On reset, derive the customer only from a usable recovery record. A valid record may complete one password change only. Ordinary correctable field-validation failure leaves a valid link usable until its original expiry. Success invalidates all other links for the customer, ends existing signed-in sessions, and preserves the account. Return HTTP 200 only after the password update and required outcomes complete; no partial success. Never automatically replay either POST.

Preserve the documented status and exact safe messages for HTTP 400 validation, HTTP 400 invalid link, HTTP 410 expired link, HTTP 415 unsupported media type, HTTP 429 rate limit, HTTP 503 recovery service unavailable and HTTP 500 unexpected failure. Normalize successes to `{ success: true, message, data }`, preserving domain payloads: `{ status: "REQUEST_ACCEPTED" }` for HTTP 202 and `{ status: "PASSWORD_RESET" }` for HTTP 200.

**Approved error-shape decision:** use the centralized `{ success: false, statusCode, message, timestamp, path }` envelope and preserve the UC's safe `code`, validation `errors`, and `retryAfterSeconds` fields where applicable. This is the researcher-approved extension to the centralized envelope. Retain the UC's status, safe message, and `Retry-After` header. Do not expose internal details.

Implement persistence only after approval of `docs/02-construction/implementation/UC-003/schema.json`. Follow existing module/entity/migration patterns, explicit TypeORM database names and the approved relationship/index/lifecycle decisions. Keep `synchronize: false`; do not alter other schemas or destructive data.

## Prompt B: Frontend UI

**Objective:** Build the Forget Password and Reset Password pages as one UC flow using the frozen desktop design evidence.

- Use case: UC-003 Recover Password.
- Components: `ForgotPasswordPage` at `/forgot-password` and `ResetPasswordPage` at `/reset-password`.
- Technologies: existing React, TypeScript, Tailwind CSS and project UI conventions.
- Frozen design: dataset `clicon-v1-2026-09-21`, node `429:9318` (`17_Forget Password`) and node `429:9808` (`18_Reset Password`), manifest checksum above.
- Required visible controls: one email field and SEND CODE; two password fields and RESET PASSWORD; independent eye controls; existing Sign In and Sign Up links; recovery breadcrumbs and shared Clicon header/footer.

Treat the frozen dataset as the full visual contract for both frames. Reconstruct visible node groups, layout, colors, typography and assets from the local snapshots. Keep the card content width 360 px with 32 px padding, inputs 44 px high and primary actions 48 px high at the captured desktop reference. Use the UC copy supplements: `Enter the email address associated with your Clicon account.` and `Enter and confirm your new password.` The captured frames do not establish mobile layouts or working prototype transitions; do not claim otherwise. Do not add a manual OTP screen, phone recovery, resend-code control or separate success page. UC-backed controls are functional; design-only controls remain visual without invented navigation/API. Add the smallest token-consistent control only where the UC requires it and record any such inference. Complete the FE runtime visual gate with 100% visible-node coverage and `>= 0.90` deterministic perceptual similarity. Do not create or run tests.

Acceptance feedback stays on the Forget Password card. Missing, empty or repeated ambiguous `code` query values show `Open the password recovery link from your email.` and a `Request a new link` link to `/forgot-password`. Invalid/expired link feedback also stays on Reset Password. Keep Sign In and Sign Up destinations. Breadcrumb steps navigate only to their named routes.

## Prompt C: Frontend Logic and API Integration

**Objective:** Connect both forms to the existing API client and implement confirmed success flows.

For Forget Password, keep state for email, loading, field/form errors, acceptance feedback and retry deadline. Validate locally, submit the exact `{ email }` body to `POST /api/v1/auth/forgot-password`, and consume the normalized success envelope. HTTP 202 stays on the page with the generic acceptance message; never imply delivery or account eligibility, fabricate a recovery code, or navigate to Reset Password from the email alone.

For Reset Password, read exactly one nonempty `code` query value on direct entry/reload. Submit `{ recoveryCode, password, confirmPassword }` to `POST /api/v1/auth/reset-password`. On confirmed HTTP 200, clear password and recovery state, navigate to `/sign-in` without the reset query, and display `Password reset successfully. Please sign in.` Do not automatically log in. Clear local authenticated state after confirmed recovery if already signed in. A URL code is not proof of validity; the server decides.

On a lost request-email response, remain on Forget Password and ask the customer to check the inbox before requesting again. On a lost reset response, clear password inputs and show `We could not confirm the result. Try signing in with your new password, or request a new recovery link.` with Sign In and Forget Password links. Do not automatically repeat either request. A later used-code rejection does not prove the earlier browser completed the reset.

## Prompt D: Validation and Error Handling

**Objective:** Complete field validation, loading behavior, retry delay and API error presentation.

Enforce only UC/project rules: email normalization/format/length; password length in Unicode code points and UTF-8 bytes without trimming or transformation; exact confirmation match; required nonempty unambiguous recovery code. Associate field labels/errors with inputs and permit keyboard submission without activating eye controls. Map field errors by exact field name. Link failures are form-level because the code is not a visible field.

Disable duplicate submission while active. For HTTP 429, disable the relevant action for the stated `retryAfterSeconds` and matching `Retry-After` delay, then permit manual retry. Preserve email after a request failure. Clear both password fields after an unsuccessful reset submission; correctable validation failure alone does not prove that the link expired. Display documented safe server messages. With no response, show `Unable to connect. Please check your connection and try again.` and the applicable uncertain-outcome guidance. Malformed or unexpected replies show `Unable to complete your request. Please try again later.` and never trigger completion navigation.

Preserve the HTTP statuses, safe messages and domain fields from the UC through the approved centralized response normalization. Do not submit on invalid input, show success for failed work, infer successful delivery, auto-resend email or auto-replay a reset.
