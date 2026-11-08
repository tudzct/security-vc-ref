---
artifact_type: coding-prompt
status: Approved
uc_id: UC-001
uc_name: Register Account and Verify Email
source_use_case: docs/01-inception/use-cases/uc-01-register-and-verify-email.md
experiment_configuration_artifact: docs/05-experiments/configurations/CONFIG-RQ3-UC001-20261108-001.json
experiment_configuration_checksum: sha256:3a4566a9cbad8a5d862253b65303fe541764331d18918502e8a07a128cadf77b
generated_at: 2026-11-08T01:07:38.588+07:00
prompt_generation_timing_method: system_timestamp_delta
prompt_generation_started_at: 2026-11-08T01:05:58.728+07:00
prompt_generation_started_epoch_ms: 1794074758728
prompt_generation_ended_at: 2026-11-08T01:07:38.588+07:00
prompt_generation_ended_epoch_ms: 1794074858588
prompt_generation_duration_seconds: 99.86
figma_source: clicon-v1-2026-09-21 / Clicon node 429:8800 / node 429:8800 / sha256:0224a22e26e2b91f139ba6656754f7cac75008e6e8a934a4561370ae8e275638
google_sheets_source: not-applicable-to-functional-prompt (the researcher-referenced sheet is isolated security-scope input and is intentionally excluded)
database_schema_artifact: docs/02-construction/implementation/UC-001/schema.json
database_schema_status: Approved
generation_output_root: finalsource/
functional_tests_allowed: false
unresolved_functional_decisions: []
---

# UC-001 Coding Prompt - Register Account and Verify Email

## Generation boundaries

Use the approved immutable Clicon use case, project rules, approved database schema, connected-source provenance and existing source conventions. Generate source code only under `finalsource/`. Do not create or run functional tests or test cases. Preserve approved behavior, HTTP status, business fields and safe messages, do not add unrelated behavior, and capture generation/repair telemetry plus the final source hash through the parent workflow.

Consume `docs/02-construction/implementation/UC-001/schema.json` exactly as approved. Keep TypeORM `synchronize: false` and implement a reviewable migration. Use Docker Compose v2 for build/runtime gates; native host Node.js/MySQL execution is unsupported.

## Prompt A: Backend API

**Objective:** Implement the public, unauthenticated registration, email-verification and manual-resend API in NestJS 11, TypeScript, TypeORM 0.3/MySQL, class-validator and Swagger.

Create these routes in `AuthController` under controller path `v1/auth`; the existing global `/api` prefix must yield:

- `POST /api/v1/auth/register`
- `POST /api/v1/auth/verify-email`
- `POST /api/v1/auth/resend-verification`

Put orchestration and transaction boundaries in `AuthService`. Put local Mailpit delivery behind a `VerificationEmailService` interface. Add the Auth module, DTOs, response types, entities and the approved migration. Extend typed environment configuration and `finalsource/compose.yaml` only as required for Mailpit, the code-HMAC secret, SMTP deadline and cleanup/limiter operation. Pin the Mailpit image version/digest, expose its UI only on loopback port `8025`, connect the backend service to `mailpit:1025`, disable forwarding/relaying and persistent mailbox storage, and make exactly one SMTP attempt per admitted register/resend request with a ten-second overall deadline and no automatic retry.

**Register request (`application/json`, all fields required, unknown fields rejected):**

```json
{
  "fullName": "Nguyen Van A",
  "email": "student@example.com",
  "password": "ExamplePass123!",
  "confirmPassword": "ExamplePass123!",
  "acceptTerms": true
}
```

Trim `fullName` and require 2-100 characters. Trim and lowercase `email`, require valid email syntax and at most 254 characters. Do not transform `password`; require at least 8 Unicode code points and at most 72 UTF-8 bytes. Require exact password confirmation and literal boolean `true` for `acceptTerms`; never persist `confirmPassword`. Hash passwords with bcrypt cost 12. Reject an existing active normalized email with HTTP 409, code `EMAIL_ALREADY_REGISTERED`, and `This email is already registered. Please sign in.`

After the shared registration limiter admits the request, serialize registration changes for the normalized email, invalidate/erase older pending registrations for that email, and create one `PENDING_DELIVERY` record. Generate a six-digit string code, store only an HMAC-SHA-256 digest bound to registration ID and code version, initialize attempt count 0 and code version 1, and set the immutable expiry to ten minutes after issuance. Commit before SMTP; never hold a database transaction open during network I/O. Only final SMTP `250` acceptance after DATA followed by guarded database finalization for the same current registration/code version changes the state to `PENDING`. Failure, rejection, connection error, or uncertain/lost acknowledgement invalidates the record and returns HTTP 503 `VERIFICATION_DELIVERY_FAILED` with `Unable to send the verification email. Please try again.` No code appears in a browser response.

**Register domain success payload, HTTP 201:**

```json
{
  "registrationId": "0ab8c6be-9c13-4b9f-95c5-b4daf89d2ba1",
  "email": "student@example.com",
  "status": "PENDING_EMAIL_VERIFICATION",
  "expiresAt": "2026-09-17T10:10:00.000Z",
  "resendAvailableAt": "2026-09-17T10:01:00.000Z"
}
```

Return it through the centralized success envelope as `{ "success": true, "message": "Verification email sent. Please check your inbox.", "data": { ... } }`.

**Verify request:**

```json
{
  "registrationId": "0ab8c6be-9c13-4b9f-95c5-b4daf89d2ba1",
  "code": "042719"
}
```

Require a UUID string and exactly six ASCII digits, preserving leading zeroes. Apply the applicable request limiters before comparison. Lock and recheck the pending row. Map missing to 404 `REGISTRATION_NOT_FOUND`, consumed to 409 `ALREADY_VERIFIED`, attempt-exhausted invalidation to 409 `VERIFICATION_ATTEMPTS_EXHAUSTED`, expired to 410 `VERIFICATION_EXPIRED`, and unexpired `PENDING_DELIVERY` to 409 `VERIFICATION_NOT_READY`. Only an unexpired `PENDING` record with fewer than five mismatches can compare a code. Use constant-time digest comparison. A well-formed mismatch commits the increment before returning; mismatches 1-4 return HTTP 400 `INVALID_VERIFICATION_CODE`, and mismatch 5 atomically sets count 5, state `INVALIDATED`, reason `ATTEMPTS_EXHAUSTED`, erases pending secrets and returns HTTP 409 `VERIFICATION_ATTEMPTS_EXHAUSTED`. Throttled, malformed, missing, terminal, expired and server-error requests do not increment this counter.

On a correct code, in one transaction create exactly one ACTIVE customer with unique normalized email and `emailVerifiedAt`, then consume and erase sensitive fields from the pending record. Map a concurrent customer uniqueness conflict to `EMAIL_ALREADY_REGISTERED`. Do not issue a JWT or authenticated session.

**Verify domain success payload, HTTP 200:**

```json
{
  "user": {
    "id": "ab40a099-e81b-4cb3-8ae3-9601cb4c258f",
    "fullName": "Nguyen Van A",
    "email": "student@example.com",
    "status": "ACTIVE",
    "emailVerified": true
  }
}
```

Return it as `{ "success": true, "message": "Email verified successfully. Please sign in.", "data": { ... } }`.

**Resend request:**

```json
{
  "registrationId": "0ab8c6be-9c13-4b9f-95c5-b4daf89d2ba1"
}
```

Accept no replacement email/code/attempt/expiry. Only an unexpired `PENDING` record below five mismatches is eligible. Enforce the 60-second cooldown and shared email/IP send budgets. Under the pending-row lock, generate a different six-digit code, increment `codeVersion`, replace the digest, enter `PENDING_DELIVERY`, update send/cooldown timestamps, and commit before SMTP. Preserve registration ID, original `issuedAt`, original `expiresAt`, and attempt count. The old code becomes invalid immediately. Guard finalization by registration ID, code version, current marker, state and expiry. SMTP failure/uncertainty invalidates the registration; expiry during send returns 410 and never activates the new code.

**Resend domain success payload, HTTP 200:**

```json
{
  "registrationId": "0ab8c6be-9c13-4b9f-95c5-b4daf89d2ba1",
  "status": "PENDING_EMAIL_VERIFICATION",
  "expiresAt": "2026-09-17T10:10:00.000Z",
  "resendAvailableAt": "2026-09-17T10:03:00.000Z"
}
```

Return it as `{ "success": true, "message": "Verification code resent. Please check your inbox.", "data": { ... } }`.

**Fixed limiter behavior:** use shared atomic server-side sliding-window storage across application instances, based on the approved MySQL schema. Enforce all applicable scopes atomically and lock scopes in a stable order: five verify requests per 60 seconds per registration ID; thirty verify requests per 60 seconds per client IP; three register/restart/resend requests per 15 minutes per normalized email; ten per 15 minutes per client IP; plus at least 60 seconds between admitted sends for a registration. Use HMAC identifiers for IP/email/registration limiter keys. IP scope charges every inbound request, including malformed requests. A parsed valid email/UUID also charges its scope. A rejected limiter request adds no events and does not extend windows. If limiter storage is unavailable, fail closed before email delivery or code comparison. Trust forwarded IP headers only from explicitly configured reverse proxies.

**Cleanup:** run idempotently at startup before auth traffic and hourly thereafter. Erase sensitive fields from expired records, keep only permitted terminal metadata, and delete terminal records at `cleanupEligibleAt` in bounded locked batches. Set the deadline once: expiry +24 hours, invalidation +24 hours, or consumption +24 hours. Do not extend it on retry. Purge disposable Mailpit messages after each run and at least every 24 hours in a long run. Never log passwords, codes, email bodies or raw pending records.

**Normalized errors:** preserve every UC HTTP status, business `code`, safe `message`, optional validation `errors`, and HTTP-429 `retryAfterSeconds` plus matching `Retry-After` header. Extend the centralized filter so the base remains `{ success: false, statusCode, message, timestamp, path }` with the UC business fields added only where applicable. For validation, map field names exactly and return HTTP 400 `VALIDATION_ERROR` / `Please correct the highlighted fields.` For unexpected failures return HTTP 500 `INTERNAL_ERROR` / `Unable to complete your request. Please try again later.` Do not expose database, SMTP or internal error details. Preserve the global interceptor/filter instead of returning raw ad-hoc responses; adjust the interceptor contract so each controller/service result can supply the exact UC message and domain data without double wrapping.

Keep Swagger request/response models aligned with all three endpoints and status mappings. Do not add unrelated authentication or business behavior.

## Prompt B: Frontend UI

**Objective:** Build `SignUpPage`/`SignUpForm` at `/sign-up` and `EmailVerificationPage`/`EmailVerificationForm` at `/verify-email` in React 18, TypeScript, Vite 8, Tailwind CSS 3 and React Router 7.

- Use Case: `UC-001 - Register Account and Verify Email`
- Frozen visual source: dataset `clicon-v1-2026-09-21`, frame `Clicon node 429:8800`, node `429:8800`, manifest checksum `sha256:0224a22e26e2b91f139ba6656754f7cac75008e6e8a934a4561370ae8e275638`
- Local snapshot: `resource/figma-design-dataset/clicon-v1-2026-09-21/nodes/429-8800`
- Detailed UI mapping: N/A; reconstruct directly from the frozen snapshot. The verification form is a UC-required state not present in the activated frame, so infer it minimally from the same authentication card, spacing, typography, colors and shell and record that visual inference downstream.

Treat the frozen snapshot as the complete visual contract for the Sign Up page. Reconstruct every visible node/group at the 1920×1708 desktop reference: full Clicon top navigation, breadcrumb, centered 424px authentication card, Sign In/Sign Up tabs, Name, Email Address, Password with `8+ characters`, Confirm Password, independent visibility icons, terms checkbox and link-styled terms/privacy text, orange SIGN UP button with arrow, separator, and Google/Apple controls, plus the full footer and captured assets. UC-backed controls are functional. Keep unrelated header/footer controls and Google/Apple sign-up visual-only; Google/Apple controls must be disabled and expose an accessible explanation that social registration is outside experiment scope. Do not invent navigation/API for Figma-only controls.

Initialize `acceptTerms` false even though the captured frame shows a checked state. Keep Terms of Condition and Privacy Policy styled as links but do not invent external destinations. Sign In navigates to `/sign-in`. Preserve Public Sans and the snapshot tokens, including primary `#FA8232`, secondary `#2DA5F3`, gray palette, 2-4px radii, card border/shadow and measured desktop spacing. Adapt responsively without omitting content.

For Email Verification, reuse the same Clicon shell/auth-card language. Show heading `Verify Your Email Address`, copy `Enter the 6-digit code sent to your email address.`, one text input labeled `Verification Code` (not six OTP boxes), a `Resend Code` link in the observed relative placement, and orange `VERIFY ME`. Add an inline return-to-Sign-Up recovery link only for missing/expired/exhausted/unavailable registration states. Keep labels programmatically associated, feedback adjacent to the relevant field, and general failures inside the current card. Show loading/success/cooldown states without creating a separate success page.

The frontend visual runtime gate must report 100% visible-node structural coverage for the frozen Sign Up frame and deterministic perceptual similarity `>= 0.90` at the canonical viewport. Do not create or run tests.

## Prompt C: Frontend Logic and API Integration

**Objective:** Connect both forms through the existing Axios API client and preserve the full registration → verification → Sign In flow without auto-login.

Create typed API functions for the exact three public routes and the normalized success/error envelopes. Extend the error type with optional UC `code`, field `errors` and `retryAfterSeconds`. Do not enable automatic POST retries.

Sign Up state: `fullName`, `email`, `password`, `confirmPassword`, `acceptTerms`, independent password-visibility state, `isSubmitting`, `fieldErrors`, and `formError`. `handleRegister` validates locally, clears stale errors, disables duplicate submission, and sends the exact request body. On HTTP 201, persist only `{ registrationId, email, expiresAt, resendAvailableAt }` under `clicon.pendingRegistration` in `sessionStorage`, clear both password fields, and navigate to `/verify-email`. Do not replace an existing pending state until a new registration succeeds.

Verification state: `registrationId`, `email`, `expiresAt`, `resendAvailableAt`, string `code`, `isVerifying`, `isResending`, per-action retry deadlines, `fieldErrors`, and `formError`. On page load, parse and validate session storage; missing/malformed state returns to `/sign-up` with a short explanation and never sends an empty ID. `handleVerify` submits `{ registrationId, code }`. On HTTP 200, remove pending state, clear the code, and navigate to `/sign-in` carrying the exact response message `Email verified successfully. Please sign in.`; store no token and do not mark the user authenticated.

`handleResend` submits only `{ registrationId }`. Disable both verification actions while either verification/resend request is in flight. Clear the old input when resend is sent because the server may have invalidated that code even if the response is lost. On HTTP 200, preserve ID/email, update `expiresAt` and `resendAvailableAt` in session storage, remain on the page, and show `Verification code resent. Please check your inbox.` A countdown may inform the UI but server time/state remains authoritative; resend cooldown alone must not disable VERIFY ME.

For HTTP 429, preserve current form/pending state, use `retryAfterSeconds`, show the wait, and disable only the affected action until its deadline; do not retry automatically. For `ALREADY_VERIFIED` or `EMAIL_ALREADY_REGISTERED`, clear unusable pending state where applicable and offer `/sign-in`. For `VERIFICATION_ATTEMPTS_EXHAUSTED`, clear pending state, disable verification/resend for that ID and offer `/sign-up`. For expired/missing registration, clear pending state and provide `/sign-up`. Preserve pending state after an unknown verification network failure. For an unknown resend network failure retain the ID, keep the input cleared and do not resend automatically. Explicit resend delivery failure clears invalid pending state and offers Sign Up.

## Prompt D: Validation and Error Handling

**Objective:** Apply exact client validation, loading behavior and safe API-error mapping while leaving the backend authoritative.

For registration, trim `fullName` for validation and require 2-100 characters; trim/lowercase email and require valid format and at most 254 characters; require password minimum 8 Unicode code points using `Array.from(password).length` and maximum 72 UTF-8 bytes using `new TextEncoder().encode(password).length`; require exact confirmation and checked terms. Never trim/transform the password. For verification require `^[0-9]{6}$`, use `inputMode="numeric"`, keep the value as a string and preserve leading zeroes. Do not call an API for invalid client input.

Map `VALIDATION_ERROR.errors` to matching request field names without renaming. Display `INVALID_VERIFICATION_CODE` below the code input and allow correction while the registration remains valid. For `VERIFICATION_NOT_READY`, retain state and allow manual retry. For `VERIFICATION_EXPIRED`, `REGISTRATION_NOT_FOUND`, `ALREADY_VERIFIED`, `VERIFICATION_ATTEMPTS_EXHAUSTED`, `EMAIL_ALREADY_REGISTERED`, `RATE_LIMIT_EXCEEDED`, `VERIFICATION_DELIVERY_FAILED` and `INTERNAL_ERROR`, use the exact UC safe messages and recovery destinations described above.

While registration is in flight, disable SIGN UP and prevent duplicates. While verify or resend is in flight, disable both VERIFY ME and Resend Code to avoid conflicting requests. Always clear the network loading flag in `finally`, but retain rate-limit, expiry and terminal disabled states. If there is no HTTP response, show `Unable to connect. Please check your connection and try again.` Unexpected/malformed server responses show `Unable to complete your request. Please try again later.` and never trigger a success transition.

Keep non-password field values after correctable failures. Clear password fields after successful registration. Do not simulate OAuth, auto-login, hard-coded verification codes, database plaintext-code lookups, automatic email resend, or additional business behavior. Do not create or run tests or test cases.
