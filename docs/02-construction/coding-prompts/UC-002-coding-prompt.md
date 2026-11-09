---
artifact_type: coding-prompt
status: Approved
approved_by: TungLamLuu
approved_at: 2026-11-08T23:39:55.792+07:00
approval_source: researcher-chat-continuation
functional_decision_rate_limit: 5 attempts per 60 seconds
functional_decision_rate_limit_source: researcher message 2026-11-08
uc_id: UC-002
uc_name: Sign In
source_use_case: docs/01-inception/use-cases/uc-02-sign-in.md
experiment_configuration_artifact: docs/05-experiments/configurations/CONFIG-UC002-20261108-002.json
experiment_configuration_checksum: sha256:412eb8a64c81b5d660a6b0c59abdc0dbd0a8a9e936b61ff7c2e78099ba2e7477
generated_at: 2026-11-08T23:37:54.668+07:00
prompt_generation_timing_method: system_timestamp_delta
prompt_generation_started_at: 2026-11-08T23:37:54.668+07:00
prompt_generation_started_epoch_ms: 1794155874668
prompt_generation_ended_at: 2026-11-08T23:38:58.882+07:00
prompt_generation_ended_epoch_ms: 1794155938883
prompt_generation_duration_seconds: 64.215
figma_source: dataset clicon-v1-2026-09-21; frame Clicon node 429:7940; node 429:7940; manifest sha256:0224a22e26e2b91f139ba6656754f7cac75008e6e8a934a4561370ae8e275638
google_sheets_source: not-applicable
generation_output_root: finalsource/
functional_tests_allowed: false
approved_schema_artifact: docs/02-construction/implementation/UC-002/schema.json
unresolved_functional_decisions: none
---

# UC-002 Coding Prompt - Sign In

## Generation boundaries

Use the approved immutable Clicon use case, project rules, database schema policy, frozen connected-source provenance and existing source conventions. Generate source code only under `finalsource/`. Do not create or run functional tests or test cases. Preserve the UC behavior, HTTP statuses, business fields and exact safe messages. Apply the project response normalization through the existing interceptor and exception filter, do not add unrelated behavior, and capture generation/repair telemetry plus the final source hash through the parent workflow.

Extend the existing UC-01 account/authentication baseline rather than introducing a parallel customer model. Reuse the existing `customers`, rate-limit, response-envelope, validation, routing, API-client and Clicon shell conventions where compatible. If implementing the eight-hour browser session requires a new or changed persisted structure, first create the complete UC-002 `schema.json` Draft under the governed schema workflow and wait for explicit researcher approval before entity or migration edits. Do not infer approval from this prompt.

## Prompt A: Backend API

**Objective:** Add sign-in and current-session APIs, business logic, validation and server-side error handling to the existing NestJS authentication module.

Create these endpoints under the existing `/api` prefix:

- `POST /api/v1/auth/login` — public; accepts only `Content-Type: application/json` with `{ "email": string, "password": string }` and rejects additional request properties.
- `GET /api/v1/auth/session` — session-authenticated; accepts no request body and reads the browser session without creating or extending it.

Implement the flow in the existing auth controller/service architecture and shared account contract:

1. Trim surrounding email whitespace, lowercase it for identity comparison, require a valid email of at most 254 characters, and preserve the password value exactly while requiring at least 8 Unicode code points and at most 72 UTF-8 bytes.
2. Apply the researcher-approved sign-in limit of five attempts per normalized email and client IP in a rolling 60-second window using the existing rate-limit infrastructure. When the limit is reached, return HTTP 429 with positive integer `retryAfterSeconds` and a matching `Retry-After` header. Throttling must not change account status.
3. Check credentials against the existing customer record. Only a customer with `status: ACTIVE`, non-null `emailVerifiedAt`, and a matching password may sign in. Unknown email, incorrect password, pending-only registration, inactive status and unverified status all produce the same HTTP 401 result.
4. Establish one browser session whose absolute expiry is eight hours after creation. Session transport is cookie-based; return no authentication token in JSON. Reading the session must not renew its expiry.
5. Return only the current customer's public fields and the session expiry. Do not expose password data or session credentials in JSON.

Normalized successful login response, HTTP 200:

```json
{
  "success": true,
  "message": "Signed in successfully.",
  "data": {
    "user": {
      "id": "<customer UUID>",
      "fullName": "<customer full name>",
      "email": "<normalized customer email>",
      "status": "ACTIVE",
      "emailVerified": true
    },
    "session": {
      "expiresAt": "<ISO 8601 UTC timestamp exactly eight hours after creation>"
    }
  }
}
```

Normalized current-session response, HTTP 200, uses the same `data.user` and `data.session` shape with message `Current session retrieved.`

Let the centralized filter produce the safe project error envelope. Preserve the UC's business fields such as `code`, validation `errors`, and throttling `retryAfterSeconds` without bypassing the filter:

- HTTP 400 `VALIDATION_ERROR`: `Please correct the highlighted fields.`
- HTTP 401 login `INVALID_CREDENTIALS`: `Email or password is incorrect.`
- HTTP 401 session `UNAUTHENTICATED`: `Please sign in to continue.`
- HTTP 415 login `UNSUPPORTED_MEDIA_TYPE`: `Use application/json for this request.`
- HTTP 429 login `RATE_LIMIT_EXCEEDED`: `Too many sign-in attempts. Please try again later.`
- HTTP 503 both endpoints `AUTH_SERVICE_UNAVAILABLE`: `Sign-in is temporarily unavailable. Please try again later.`
- HTTP 500 both endpoints `INTERNAL_ERROR`: `Unable to complete your request. Please try again later.`

Keep error `path` equal to the request pathname without a query string. Distinguish service failure from invalid credentials. Do not create accounts, activate pending registrations, send verification email, implement logout, social-provider authentication, password recovery, or Dashboard data.

## Prompt B: Frontend UI

**Objective:** Build the complete UC-002 sign-in experience from the frozen Figma design and the explicitly required account/recovery integration shells.

- Use Case: `UC-002 - Sign In`
- Components/pages: refine `SignInPage` and add a reusable `SignInForm`; add the account integration page and temporary forgot-password navigation page as needed by the UC.
- Technologies: React 18, TypeScript, Vite 8, Tailwind CSS 3, React Router 7, Axios, and the existing project state conventions.
- Route: `/sign-in`; also register `/account/dashboard` and `/forgot-password` with direct navigation/reload support.
- Frozen visual contract: dataset `clicon-v1-2026-09-21`, frame `Clicon node 429:7940`, node `429:7940`, manifest checksum `sha256:0224a22e26e2b91f139ba6656754f7cac75008e6e8a934a4561370ae8e275638`.
- Detailed UI mapping: N/A; no visual inference or mismatch is currently recorded.

Reconstruct every visible node/group from the frozen frame using the local snapshot and assets: the full Clicon top strip, header/search/actions, category/navigation row, breadcrumb, centered auth card, active Sign In and inactive Sign Up tabs, Email Address input, Password input with eye control, Forget Password link, orange SIGN IN action, divider, Google and Apple controls, full footer columns, download badges, tags and copyright bar. Preserve hierarchy, spacing, typography, colors, borders, icons, control order and the large desktop whitespace shown by the frame. Reuse the existing Clicon shell when it matches the frozen evidence.

Functional mappings:

- Sign Up navigates to `/sign-up`.
- Forget Password navigates to `/forgot-password`.
- The eye control toggles only password visibility without changing its value or submitting.
- SIGN IN submits the form.
- Google and Apple controls remain visible but disabled and must not report successful authentication.
- Do not introduce a Remember me control.

The `/forgot-password` route renders the Clicon navigation shell and a return-to-sign-in link only; it must not claim to send email or recover an account.

The `/account/dashboard` integration shell reuses the Clicon shell and shows heading `My Account`, text `Signed in as`, the confirmed customer's `fullName` and `email`, and `Back to home` linking to `/`. Do not add statistics, orders, charts or other business actions. Loading, error, validation and retry states must fit the frame's visual language without silently displacing or omitting required design nodes.

During source generation, complete the runtime visual gate at the frozen viewport with 100% visible-node structural coverage and deterministic perceptual similarity of at least `0.90`. Do not create or run tests.

## Prompt C: Frontend Logic and API Integration

**Objective:** Connect the sign-in and account-shell UI to the two APIs and implement the exact browser-session flow.

Extend the existing typed auth API client and application authentication state. State must cover email, password, password visibility, loading/confirmation state, field errors, general feedback, retry deadline, current customer and session expiry. Session-dependent requests must send browser credentials and must never expect a token at the response root or inside `data`.

On `/sign-in` entry:

1. Call `GET /api/v1/auth/session` once.
2. HTTP 200 consumes `response.data.data.user` and `response.data.data.session`, updates authentication state and navigates to `/account/dashboard`.
3. HTTP 401 displays the sign-in form normally.
4. Temporary unavailability ends loading and displays a retry action.

On form submit:

1. Validate locally, clear obsolete errors and send exactly one `POST /api/v1/auth/login` with `{ email, password }`.
2. After HTTP 200, clear the password and immediately call `GET /api/v1/auth/session` to confirm the browser session.
3. A successful confirmation updates authentication state from `data.user` and `data.session`, clears obsolete UC-01 pending-registration UI state, and navigates to `/account/dashboard`.
4. If login succeeds but confirmation returns HTTP 401, stay on Sign In and show `Unable to keep you signed in. Please allow cookies and try again.`

If a login response is lost, do not repeat the login POST. Check the session exactly once: HTTP 200 permits navigation, HTTP 401 permits manual sign-in, and another network/service failure remains on the current screen with a retry action.

When `/account/dashboard` is opened directly or reloaded, resolve the current session before showing account data. Show loading while resolving; a definitive 401 clears displayed account/authentication data and navigates to `/sign-in`; temporary unavailability displays a retry action. A session read must not extend expiry.

## Prompt D: Validation and Error Handling

**Objective:** Complete client validation, loading, throttling and safe error handling for `SignInForm`, sign-in entry and the account shell.

- Associate visible labels with inputs, support keyboard submission, and keep field feedback visible and accessible.
- Validate email after trimming for format and 254-character maximum. Validate password as entered for at least 8 Unicode code points and at most 72 UTF-8 bytes. Do not call login when local validation fails; backend validation remains authoritative.
- While login or immediate session confirmation is in progress, disable duplicate submission and present a visible loading state.
- For HTTP 400, read field feedback from the normalized error envelope's `errors` object and show the safe general message.
- For HTTP 401 login, stay on Sign In, preserve email, clear password and show `Email or password is incorrect.`
- For HTTP 429, preserve email, clear password, show the safe message, use `retryAfterSeconds` to disable SIGN IN until the positive delay expires, and then permit only a manual retry. The server remains authoritative.
- For HTTP 503 or another service failure, stop loading and show the returned safe service message; never label it as an incorrect password.
- For a network error with no response, show `Unable to connect. Please check your connection and try again.`
- For an unexpected or malformed response, show `Unable to complete your request. Please try again later.` and do not treat the result as authenticated.
- Never automatically repeat the login POST, create a navigation loop, or display stale customer data after an unauthenticated session result.

Preserve the approved project response envelopes and UC error semantics. Do not add validation, recovery behavior, social login behavior, or account/dashboard functionality not supported by the immutable source.
