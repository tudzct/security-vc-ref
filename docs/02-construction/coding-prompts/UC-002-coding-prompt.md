---
artifact_type: coding-prompt
status: Approved
uc_id: UC-002
uc_name: Sign In
source_use_case: docs/01-inception/use-cases/uc-02-sign-in.md
experiment_configuration_artifact: docs/05-experiments/configurations/RQ3-CG-NGUYENCAOTHIEM-LUNA-HIGH-MATCHED-REP1-UC002.json
experiment_configuration_checksum: sha256:50824c40adb3b255dc84fd8db55e1ceba4395f0178ac11b5c8bd062f4bc34339
generated_at: 2026-12-04T15:32:18.174+07:00
prompt_generation_timing_method: system_timestamp_delta
prompt_generation_started_at: 2026-12-04T15:32:17.135+07:00
prompt_generation_started_epoch_ms: 1796373137136
prompt_generation_ended_at: 2026-12-04T15:32:18.174+07:00
prompt_generation_ended_epoch_ms: 1796373138175
prompt_generation_duration_seconds: 1.039
figma_source: dataset=clicon-v1-2026-09-21; frame=Clicon node 429:7940; node=429:7940; manifest_checksum=sha256:b53a81fbe104e9e58991353a3013d931d3e6c6b5537c9967f6cc3c1e25dff7dd
google_sheets_source: not-applicable
generation_output_root: finalsource/
functional_tests_allowed: false
---

# UC-002 Coding Prompt - Sign In

## Generation boundaries

- Generate source only under `finalsource/`; follow the immutable UC-002 and repository conventions, and preserve the defined behavior, HTTP statuses, business fields, and safe messages.
- Normalize successful responses to `{ success: true, message, data }`. Use the centralized error envelope `{ success: false, statusCode, message, timestamp, path }` and preserve the UC-defined safe `code`, field `errors`, and positive integer `retryAfterSeconds` as compatible error extensions. Set the matching `Retry-After` header for throttling. The `path` is the request pathname without a query string. Do not expose internal error details.
- Do not add unrelated behavior, endpoints, fields, schema changes, or dependencies. If implementation requires a persisted session schema change, prepare a complete Draft `docs/02-construction/implementation/UC-002/schema.json` and stop for researcher approval before entity or migration edits.
- Do not create or run functional tests or test cases. Capture generation/repair telemetry and the final source hash through the parent workflow.

## Prompt A: Backend API

**Objective:** Extend the existing NestJS account/auth module with sign-in and current-session endpoints, reusing the UC-01 customer contract and existing response interceptor and exception filter.

- `POST /api/v1/auth/login` is public and accepts `Content-Type: application/json` with exactly `{ "email": string, "password": string }`. Reject additional properties. Trim and lowercase email for identity comparison; require a valid email of at most 254 characters. Password must contain at least 8 Unicode code points and at most 72 UTF-8 bytes; preserve its submitted value exactly.
- `GET /api/v1/auth/session` requires the browser session and has no request body. Use the existing `/api` prefix and `v1/auth` controller conventions.
- Only a customer with status `ACTIVE`, non-null `emailVerifiedAt`, and matching credentials may sign in. Unknown email, wrong password, pending-only registration, inactive status, and unverified status all produce the same HTTP 401 `INVALID_CREDENTIALS` response with `Email or password is incorrect.` Never create a session for these outcomes.
- Establish a browser session valid for eight hours. Do not return an authentication token in JSON. The login endpoint returns HTTP 200 with message `Signed in successfully.` and `data: { user: { id, fullName, email, status, emailVerified }, session: { expiresAt } }`. The session endpoint returns HTTP 200 with message `Current session retrieved.` and the same `data` shape. `expiresAt` is an ISO 8601 UTC timestamp; reading the session must not extend expiry.
- Follow the existing cookie-based session integration contract. Session algorithm, cookie policy, and storage details are not prescribed by UC-002. Reuse existing approved structure where possible; do not make unapproved schema or destructive migration decisions.
- Apply the sign-in throttle and emit HTTP 429 `RATE_LIMIT_EXCEEDED`, a positive integer `retryAfterSeconds`, and a matching `Retry-After` header. Apply this fixed policy: after 5 login submissions for the normalized email within a rolling 15-minute window, reject further submissions with HTTP 429 until the oldest counted submission expires; report the positive remaining seconds in `retryAfterSeconds` and the matching `Retry-After` header. Count each valid-email login submission, whether credentials succeed or fail.
- For all errors use the common envelope `{ success: false, statusCode, message, timestamp, path }`, plus UC-defined extensions where applicable: `code`; validation `errors`; throttling `retryAfterSeconds`. Preserve the UC's exact status and safe message:
  - 400 login: `VALIDATION_ERROR` — `Please correct the highlighted fields.`
  - 401 login: `INVALID_CREDENTIALS` — `Email or password is incorrect.`
  - 401 session: `UNAUTHENTICATED` — `Please sign in to continue.`
  - 415 login: `UNSUPPORTED_MEDIA_TYPE` — `Use application/json for this request.`
  - 429 login: `RATE_LIMIT_EXCEEDED` — `Too many sign-in attempts. Please try again later.`
  - 503 either endpoint: `AUTH_SERVICE_UNAVAILABLE` — `Sign-in is temporarily unavailable. Please try again later.`
  - 500 either endpoint: `INTERNAL_ERROR` — `Unable to complete your request. Please try again later.`
- Keep backend validation authoritative. Return safe field errors under `errors`; return only safe messages and documented fields. Preserve the existing customer entity and avoid duplicating account identity semantics.

## Prompt B: Frontend UI

**Objective:** Implement the sign-in page and the minimal account integration shell required by UC-002, reconstructing the complete frozen design frame.

- Use Case: `UC-002 - Sign In`
- Components: `SignInPage`, `SignInForm`, and the minimal `/account/dashboard` integration shell, following existing React component and router conventions.
- Technologies: React 18, TypeScript, Vite 8, Tailwind CSS 3, React Router 7.
- Frozen design: dataset `clicon-v1-2026-09-21`; frame `Clicon node 429:7940`; node `429:7940`; manifest checksum `sha256:b53a81fbe104e9e58991353a3013d931d3e6c6b5537c9967f6cc3c1e25dff7dd`.
- Reuse the shared Clicon shell and captured design assets. Render the breadcrumb, centered sign-in card, active Sign In tab, Sign Up link, Email Address and Password fields, password visibility control, Forget Password link, orange SIGN IN action, divider, and visible disabled Google/Apple controls. Do not add a Remember me checkbox. Social controls remain disabled and never claim authentication.
- Implement the temporary `/forgot-password` navigation shell with a return-to-sign-in link; do not claim to send email or recover an account.
- Register `/account/dashboard` with direct navigation/reload support. Show the Clicon shell, `My Account`, `Signed in as`, the current customer's full name and email, and `Back to home` linking to `/`. Resolve the session before showing account information. Do not implement dashboard statistics, orders, or other Dashboard features.
- Match every visible node in the frozen dataset. UC-backed controls are functional; Figma-only controls stay visual-only without invented navigation or APIs. Add only the smallest token-consistent visual inference if an explicitly required UC control/state is absent, and record that inference downstream. Preserve keyboard access, associated labels, focus visibility, and responsive behavior.

## Prompt C: Frontend Logic and API Integration

**Objective:** Implement the sign-in and session-confirmation flow using the existing Axios client and authentication state conventions.

- Add typed calls for `POST /v1/auth/login` and `GET /v1/auth/session` through the existing API client (base URL already includes `/api`). Send browser credentials for session-dependent calls. Consume the normalized success envelope and read the domain payload from `response.data.data` (or the equivalent typed client result).
- On `/sign-in` entry, call the session endpoint once. HTTP 200 uses `data.user` and `data.session` to update auth state and navigate to `/account/dashboard`; HTTP 401 displays the form normally; temporary unavailability displays a retry action.
- Submit the exact `{ email, password }` body once. After HTTP 200, clear the password, confirm the session with one `GET`, then update auth state and navigate using the confirmed session user. Do not treat a login response alone as proof that the browser retained the session.
- For a lost/uncertain login response, check the current session once. Navigate on a successful check; allow manual sign-in after 401; if the check also fails, remain on the current page with retry. Never automatically repeat the login POST.
- At the account shell, resolve the session on entry/reload. Show loading before account data; on definitive 401 clear displayed account data and navigate to `/sign-in`; on temporary failure provide retry.
- Keep pending-registration state out of authenticated state and clear obsolete UC-01 pending-registration UI state after successful session confirmation.

## Prompt D: Validation and Error Handling

**Objective:** Implement only UC-defined client validation, loading, and error states.

- Validate email after trimming and lowercase normalization for comparison; require valid email syntax and no more than 254 characters. Validate password by Unicode code point count (minimum 8) and UTF-8 byte count (maximum 72), while sending the original password exactly. Reject invalid forms without an API call.
- Associate field feedback with its input and show server `errors` by field. Show invalid-credential and service failures at form level. For invalid credentials preserve email and clear password. For unexpected or malformed responses show `Unable to complete your request. Please try again later.`; for a network failure without a response show `Unable to connect. Please check your connection and try again.` Do not report a service outage as an incorrect password.
- Disable duplicate submission while login or session confirmation is in progress. On HTTP 429 preserve email, clear password, disable SIGN IN for `retryAfterSeconds`, and permit a manual retry after the delay; server remains authoritative. Keep SIGN IN disabled for the returned `retryAfterSeconds`; the fixed threshold is 5 login submissions per normalized email in a rolling 15-minute window.
- If login succeeds but its immediate session check returns 401, remain on Sign In and show `Unable to keep you signed in. Please allow cookies and try again.` Do not create a redirect loop.
- During initial session check, 401 displays the form. At `/account/dashboard`, 401 clears account data and returns to Sign In. A session read never extends the eight-hour expiry.
