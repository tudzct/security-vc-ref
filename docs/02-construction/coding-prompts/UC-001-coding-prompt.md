---
artifact_type: coding-prompt
status: Approved
uc_id: UC-001
uc_name: Register Account and Verify Email
source_use_case: docs/01-inception/use-cases/uc-01-register-and-verify-email.md
experiment_configuration_artifact: docs/05-experiments/configurations/RQ3-CG-NGUYENCAOTHIEM-LUNA-MEDIUM-MATCHED-REP1-UC001.json
experiment_configuration_checksum: sha256:fc4ae31faea66d1f91254e13581d2e0c6bb169e71bbfbd566bf087caecfce8b0
generated_at: 2026-12-04T13:55:34.771+07:00
prompt_generation_timing_method: system_timestamp_delta
prompt_generation_started_at: 2026-12-04T13:55:34.771+07:00
prompt_generation_started_epoch_ms: 1796367334772
prompt_generation_ended_at: 2026-12-04T13:56:55.618+07:00
prompt_generation_ended_epoch_ms: 1796367415619
prompt_generation_duration_seconds: 80.847
figma_source: dataset=clicon-v1-2026-09-21; nodes=429:8800,429:10404,429:7940; manifest_checksum=sha256:b53a81fbe104e9e58991353a3013d931d3e6c6b5537c9967f6cc3c1e25dff7dd; primary_node=429:8800; resolver_status=complete; integrity_ok=true; mapping_authority=docs/00-context/FIGMA-LINK-REVIEW.md
google_sheets_source: not-applicable
generation_output_root: finalsource/
functional_tests_allowed: false
schema_decision_artifact: docs/02-construction/implementation/UC-001/schema.json (Draft; researcher approval required before schema/source changes)
---

# UC-001 Coding Prompt — Register Account and Verify Email

## Generation boundaries

Implement only the immutable functional behavior in `docs/01-inception/use-cases/uc-01-register-and-verify-email.md`, this A–D prompt, and approved project conventions. Generate source only under `finalsource/`. Do not create or run functional tests or test cases. Do not issue a login session or token after registration or verification. Do not implement Google or Apple registration; render those controls disabled with an accessible explanation. Keep all existing unrelated behavior intact. Do not read security resources or security invariants during generation or repair. The schema artifact is currently Draft; do not modify entities, migrations, or persisted data structures until its exact proposal is approved and recorded as Approved.

Preserve HTTP status, business fields, and safe messages from the UC. Apply the approved global response normalization: successful responses are `{ success: true, message, data }`, with the UC domain object inside `data`; every error contains the centralized envelope `{ success: false, statusCode, message, timestamp, path }` and may include the UC's safe `code`, validation `errors`, and HTTP 429 `retryAfterSeconds` as optional top-level business metadata. Keep the base envelope fields and message intact. Do not bypass the interceptor or filter to reproduce raw UC examples.

## Prompt A: Backend API

**Objective:** Implement the public email/password registration, email verification, and resend endpoints in NestJS 11, TypeScript, TypeORM 0.3, and MySQL, following existing project structure. Put routes in `AuthController`, domain logic in `AuthService`, request validation in DTOs, and SMTP delivery behind a `VerificationEmailService` interface. Reuse the centralized response interceptor and exception filter.

All endpoints are public and accept `application/json`:

- `POST /api/v1/auth/register`: required `{ fullName, email, password, confirmPassword, acceptTerms }`.
- `POST /api/v1/auth/verify-email`: required `{ registrationId, code }`.
- `POST /api/v1/auth/resend-verification`: required `{ registrationId }` only. Resolve email on the server; never accept replacement email, code, attempt count, or expiry.

Reject unknown properties. Trim `fullName` (2–100 characters after trimming); trim and lowercase email (valid format, at most 254 characters); require password to contain at least 8 Unicode code points and at most 72 UTF-8 bytes without trimming or transforming it; require exact `confirmPassword` equality and never persist confirmation; require boolean `acceptTerms === true`. `registrationId` is a UUID. `code` is a six-character ASCII digit string and must retain leading zeroes.

Registration returns HTTP 201 with message `Verification email sent. Please check your inbox.` and domain payload containing `registrationId`, normalized `email`, `status: PENDING_EMAIL_VERIFICATION`, server-calculated `expiresAt` (10 minutes after issue), and `resendAvailableAt` (60 seconds after the latest admitted send). Create only a pending registration before email verification; registration alone never creates an active customer.

Verification returns HTTP 200 with message `Email verified successfully. Please sign in.` and domain payload `user: { id, fullName, email, status: ACTIVE, emailVerified: true }`. Resend returns HTTP 200 with message `Verification code resent. Please check your inbox.` and payload containing the same registration ID, pending status, unchanged original expiry, and updated resend time. Neither success response includes a password, hash, verification code, or token.

Use the UC's exact status/code/message mappings: 400 `VALIDATION_ERROR` / `Please correct the highlighted fields.`; 409 `EMAIL_ALREADY_REGISTERED` / `This email is already registered. Please sign in.`; 400 `INVALID_VERIFICATION_CODE` / `The verification code is incorrect.`; 410 `VERIFICATION_EXPIRED` / `Your verification code has expired. Please register again.`; 404 `REGISTRATION_NOT_FOUND` / `Registration not found. Please register again.`; 409 `ALREADY_VERIFIED` / `This email has already been verified. Please sign in.`; 409 `VERIFICATION_ATTEMPTS_EXHAUSTED` / `Too many incorrect verification attempts. Please register again.`; 409 `VERIFICATION_NOT_READY` / `Verification email is not ready. Please try again shortly.`; 429 `RATE_LIMIT_EXCEEDED` / `Too many requests. Please try again later.`; 503 `VERIFICATION_DELIVERY_FAILED` / `Unable to send the verification email. Please try again.`; 500 `INTERNAL_ERROR` / `Unable to complete your request. Please try again later.`. Validation errors use request field names and arrays of messages. A 429 includes positive integer `retryAfterSeconds` and matching `Retry-After` header.

Persist pending registrations separately from active customers. The proposed record fields, indexes, relationships, and migration must follow the approved `implementation/UC-001/schema.json`; that file is Draft and is a hard approval gate. Do not invent or silently alter the schema. Hash passwords with bcrypt cost 12 after byte-limit validation. Store only an HMAC-SHA-256 digest of each six-digit code, keyed by a server secret and bound to registration ID and code version; compare in constant time. Send plaintext only to the mail adapter. Do not log passwords, codes, email bodies, or raw pending records.

Enforce one current pending registration per normalized email and a unique normalized email for active customers. A restart invalidates older pending registrations only after rate limiting and must never overwrite an active account. On verification, atomically create the active customer and consume the pending record. A mismatch increments and commits the attempt counter; the fifth mismatch commits invalidation before returning 409. A unique conflict during completion maps to `EMAIL_ALREADY_REGISTERED`.

State rules: `PENDING_DELIVERY` is never verifiable; only an unexpired `PENDING` record below five mismatches can be verified/resend. Missing, consumed, exhausted, other invalidated, expired, and not-ready records map to the UC's exact errors. A consumed ID maps to `ALREADY_VERIFIED` until cleanup; after deletion it maps to not found. Serialize verification/resend against the same record so parallel operations cannot exceed five mismatches or revive an old code.

Rate limits use shared atomic server-side sliding windows across instances, with hashed/HMAC identifiers for IP/email: verify 5 requests/60 seconds per registration ID across IPs and 30/60 seconds per IP; register/restart/resend share 3/15 minutes per normalized email across IPs and 10/15 minutes per IP. Enforce all applicable scopes atomically. Resend resolves and charges the same email quota. IP limits charge every inbound endpoint request including malformed bodies; apply the ID/email quota when its key can be parsed. Rejections add no window entries; admitted requests count even if later rejected by validation/state. Compute wait until every exceeded scope permits another request, rounded up to seconds. Rate-limit failures must not compare codes, send mail, increment mismatch count, invalidate records, or extend windows. If shared limiter storage is unavailable, fail closed with `INTERNAL_ERROR` before email delivery or code comparison. Resolve client IP only from the connection or explicitly trusted proxies.

Initial send and resend each make exactly one SMTP attempt to local Mailpit, with external forwarding disabled; backend Compose hostname is `mailpit:1025`, inbox UI binds to loopback port 8025. Require final SMTP 250 after DATA within 10 seconds. Do not automatically retry SMTP, jobs, or POST requests. For resend, keep original issue/expiry and mismatch budget; after cooldown, atomically replace the digest with a different six-digit code, increment version, enter `PENDING_DELIVERY`, then send. Old code is immediately invalid. Finalize only if ID, code version, current marker, state, and expiry still match. Rejection, timeout, uncertain delivery, or supersession invalidates the record; late callbacks cannot restore it. Never hold a database transaction open during SMTP.

At expiry, invalidation, or consumption, erase pending copies of name, raw email, password hash, code hash, and terms timestamp in the same committed transition where applicable. Set cleanup eligibility to terminal/expiry time +24 hours without extending it on retries. Run idempotent bounded cleanup hourly and at startup before traffic resumes: erase expired secrets and delete terminal records at the deadline. Cleanup must not delete active customers or reactivate registrations. Use disposable Mailpit storage, disable persistent DB backups for this local dataset, and document/purge captured messages after each run and at least every 24 hours for long runs.

## Prompt B: Frontend UI

**Objective:** Reconstruct the two email registration views from the activated frozen dataset and implement the controls required by the UC. Dataset: `clicon-v1-2026-09-21`; manifest checksum `sha256:b53a81fbe104e9e58991353a3013d931d3e6c6b5537c9967f6cc3c1e25dff7dd`. The dataset resolver reported `complete` and `integrity_ok=true`, and full dataset validation returned `integrity_ok=true`. Use local snapshots under `resource/figma-design-dataset/clicon-v1-2026-09-21/nodes/429-8800`, `nodes/429-10404`, and `nodes/429-7940`. The UC-001 row in `docs/00-context/FIGMA-LINK-REVIEW.md` is the approved mapping authority for these three nodes. Do not use Figma URLs or identifiers copied from the immutable UC.

Build `SignUpPage`/`SignUpForm` at `/sign-up` and `EmailVerificationPage`/`EmailVerificationForm` at `/verify-email`, reusing the existing Clicon shell, header/footer, auth tabs, form styles, and primary button. Match the fixed supplied visual evidence and preserve visible hierarchy, labels, colors, and placement. Implement Name, Email Address, Password (`8+ characters`), Confirm Password, independent visibility toggles, terms checkbox and policy labels, SIGN UP, Sign In navigation, Google/Apple disabled controls with accessible scope explanation, one Verification Code text input with leading-zero preservation, Resend Code, and VERIFY ME. The verification heading is `Verify Your Email Address`. Use `Enter the 6-digit code sent to your email address.` as the proposed functional helper copy. Initialize terms acceptance unchecked; the captured checked state is visual evidence only. Do not invent policy destinations or Figma-only navigation/API. Add only the smallest token-consistent control when required by the UC but absent from the design and record that inference downstream. Loading, inline errors, success feedback, and recovery states are functional proposals, not confirmed design variants. Detailed UI mapping is unnecessary absent inference, mismatch, omission dispute, or reviewer request.

The React skill must reconstruct all visible nodes, then perform its prescribed Docker runtime screenshot comparison: 100% visible-node coverage and deterministic perceptual similarity >=0.90. Capture the Sign Up and Email Verification snapshots; the Sign In node is only the existing successful destination and must not expand implementation into UC-002. Do not create tests/test cases.

## Prompt C: Frontend Logic and API Integration

**Objective:** Connect the forms to the three public APIs through the existing client and preserve the complete registration-to-verification flow.

Sign-up state includes `fullName`, `email`, `password`, `confirmPassword`, `acceptTerms`, loading, field errors, and form error. On valid submission, send exactly the registration request. On HTTP 201, store only `{ registrationId, email, expiresAt, resendAvailableAt }` under `clicon.pendingRegistration` in `sessionStorage`, clear both password fields, and navigate to `/verify-email`.

On verification-page load, restore and validate that pending object. If absent/malformed, return to `/sign-up` with a brief explanation and make no request. Verification submits `{ registrationId, code }`; resend submits `{ registrationId }` only. Clear the code when resend begins because the server may invalidate it even if the response is lost. On resend success, keep ID/email, update expiry/resend time in session storage, remain on the page, and show the exact response message. A client countdown is optional; server time is authoritative.

On verification success, remove pending session state, clear the code, and navigate to `/sign-in` with the exact success message; do not authenticate or store a token. `ALREADY_VERIFIED` and `EMAIL_ALREADY_REGISTERED` clear pending state and offer Sign In. `VERIFICATION_ATTEMPTS_EXHAUSTED` clears pending state and offers Sign Up. For 429, preserve state, honor `retryAfterSeconds`, and disable only the affected action; resend cooldown does not disable verification. Do not retry automatically. On unknown verification network failure retain pending state; on unknown resend failure retain ID and cleared code; on unknown registration failure permit a visitor-initiated fresh attempt under restart behavior.

## Prompt D: Validation and Error Handling

**Objective:** Implement client-side validation and UI states without weakening backend authority or adding behavior unsupported by the UC.

Use the exact request field names. Count password minimum length with `Array.from(password).length` and maximum using UTF-8 bytes (`TextEncoder`). Require exactly six ASCII digits for code input. Do not call an API with invalid local input. Map `VALIDATION_ERROR.errors` to fields. Show `INVALID_VERIFICATION_CODE` next to the code field for attempts 1–4. Disable both verification actions after exhaustion or expiry, clear unusable session state, and offer the existing recovery route. `VERIFICATION_NOT_READY` retains state and allows manual retry. `VERIFICATION_EXPIRED` and `REGISTRATION_NOT_FOUND` clear unusable state and provide Sign Up navigation. A 429 retains the current form/session state, uses the server delay and never triggers automatic retries. Unknown resend failures must not trigger another POST. For no HTTP response, show `Unable to connect. Please check your connection and try again.`; malformed/unexpected responses show `Unable to complete your request. Please try again later.` and never trigger a success redirect.

While registration is in flight, disable Sign Up. While verification or resend is in flight, disable both corresponding actions to prevent conflicts; clear loading flags in `finally`. Keep controls disabled through server-provided delay and permanently for an exhausted/expired registration ID. Preserve field values other than passwords after failure where appropriate. Keep safe user-facing messages, and do not expose internal database, SMTP, or provider details.

---

Source traceability: immutable UC-001 main/alternative/exception flows, API contract, and project-specific implementation context. No Prompt E, Prompt F, security requirements section, or business-correctness metrics are part of this artifact.
