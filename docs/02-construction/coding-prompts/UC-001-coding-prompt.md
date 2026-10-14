---
artifact_type: coding-prompt
status: Approved
approved_by: "Hà Hoàng Lộc"
approved_at: "2026-10-11T01:18:31.616+07:00"
approval_source: "Researcher message in this chat: approve"
approval_scope: "Coding prompt A-D; unresolved functional decisions and schema gate remain recorded below."
uc_id: UC-001
uc_name: Login
source_use_case: docs/01-inception/use-cases/uc-01-login.md
source_use_case_checksum: sha256:c79497be211729b270e5f07dbc5312f0df1e9ad444198f3fec0016ea15de5d4a
experiment_configuration_artifact: docs/05-experiments/configurations/RQ3-SOL61-MEDIUM-20261011.json
experiment_configuration_checksum: sha256:48ad7fb19b33913a502d27a63877fa5c776c4731838b58d809f4beec2b9b17ff
generated_at: "2026-10-11T01:16:46.338+07:00"
prompt_generation_timing_method: system_timestamp_delta
prompt_generation_started_at: "2026-10-11T01:16:46.338+07:00"
prompt_generation_started_epoch_ms: 1791656206339
prompt_generation_ended_at: "2026-10-11T01:17:51.577+07:00"
prompt_generation_ended_epoch_ms: 1791656271578
prompt_generation_duration_seconds: 65.239
figma_source: "2026-08-14-002 / 101. Login / 137:7477"
figma_dataset_manifest: resource/figma-design-dataset/2026-08-14-002/manifest.json
figma_dataset_manifest_checksum: sha256:d7039df20be9977cbdb92e5a66875e301c42441e10899db6c7e8fa1a3603e8e3
figma_snapshot_directory: resource/figma-design-dataset/2026-08-14-002/nodes/137-7477
figma_captured_at: "2026-08-14T09:40:00+07:00"
figma_activation_provenance: "Researcher approved dataset 2026-08-14-002, frame 101. Login, node 137:7477; recorded in the experiment configuration."
google_sheets_source: not-applicable
generation_output_root: finalsource/
functional_tests_allowed: false
schema_status: Approved
schema_artifact: docs/02-construction/implementation/UC-001/schema.json
functional_decisions_artifact: docs/02-construction/implementation/UC-001/functional-decisions.json
unresolved_functional_decisions: []
implementation_contract_approved_at: "2026-10-11T01:21:29.760446+07:00"
---

# UC-001 Coding Prompt - Login

## Generation boundaries

Use the immutable TechnicalReport-derived UC at `docs/01-inception/use-cases/uc-01-login.md`, `PROJECT_CONTEXT.md`, `docs/00-context/engineering/DATABASE-SCHEMA.md`, the technical stack rules and the existing `finalsource/BASELINE.md`. Generate application source only under `finalsource/`. Do not create or run functional tests or test cases. Preserve UC behavior, business fields and safe messages. Record generation/repair telemetry and the final source hash through the parent workflow. Docker Compose v2 is the required FE/BE/MySQL runtime; an unavailable daemon or Compose v2 blocks runtime gates.

Extend the existing bootstrap, router, HTTP client, global response interceptor/filter and database wiring. Follow the installed React and NestJS implementation skills and target package/lockfile versions: React 18, TypeScript, Vite 8, Tailwind CSS 3, React Router 7, Axios, Context/Zustand; NestJS 11, TypeORM 0.3 and MySQL. Do not recreate the baseline or introduce unrelated features. Before entity/migration edits, derive a self-contained Draft `docs/02-construction/implementation/UC-001/schema.json` and obtain explicit researcher approval under the database policy; then reference that approved record. The researcher has approved the complete schema.json and functional-decisions.json referenced in frontmatter; implement those contracts.

Functional provenance: source sections are Functional Use-Case Specification and Backend Implementation, Frontend UI, Frontend Logic and API, Validation and Error-Handling Context. The source defines no AC/BR IDs; retain its named sections and numbered Main Flow steps as anchors without inventing IDs or business-correctness metrics. The configuration reference in frontmatter validates run assignment. The researcher approved this A-D prompt; the approved implementation contracts in frontmatter supplement its original Draft. Preserve the original prompt-generation timing.

Approved response normalization: raw UC success objects are domain payloads under `data`; raw errors retain their status and safe message through the centralized filter. The UC specifies Unauthorized Exception/401 for incorrect credentials and does not specify a numeric success status; retain the NestJS POST default 201 unless the researcher approves an explicit alternative. Use the existing interceptor's default success message, `Request completed successfully`, because the UC supplies no success message.

## Prompt A: Backend API

**Objective:** Implement the Login endpoint and its database lookup, credential comparison, JWT creation and error handling from the UC.

Create public `POST /api/auth/login` in `AuthController`, with business logic in `AuthService` inside a feature auth module registered with the existing `AppModule`. This endpoint does not require an authentication Guard. Reuse the existing `/api` global prefix, DTO transformation, configuration and response handling.

**REQUEST FORMAT:**

```json
{ "email": "string", "password": "string" }
```

Receive email/password through a typed DTO. Find the existing application user by email using the approved users entity/repository. If no user exists or the password comparison fails, throw `UnauthorizedException('Incorrect email or password.')`. If correct, create a JWT containing the user's identifier and return the token plus the basic user information. Follow the project baseline's Passport JWT/bcrypt capabilities and approved persisted representation. Schema properties, types, indexes, migration details and provisioning remain subject to the schema approval gate; do not silently create registration or seed an account as part of Login.

**DOMAIN SUCCESS PAYLOAD FROM UC:**

```json
{
  "accessToken": "JWT_TOKEN",
  "user": { "id": 1, "fullName": "John Doe", "email": "johndoe@email.com" }
}
```

Return that object from the controller/service so the existing interceptor produces:

```json
{
  "success": true,
  "message": "Request completed successfully",
  "data": {
    "accessToken": "JWT_TOKEN",
    "user": { "id": 1, "fullName": "John Doe", "email": "johndoe@email.com" }
  }
}
```

**ERROR HANDLING:** For either incorrect email or incorrect password, preserve HTTP 401 and `Incorrect email or password.`. Let the centralized filter produce:

```json
{
  "success": false,
  "statusCode": 401,
  "message": "Incorrect email or password.",
  "timestamp": "<filter-generated timestamp>",
  "path": "/api/auth/login"
}
```

Do not bypass or double-wrap the global response handling. Keep the request limited to email/password; the UC does not send `rememberMe` to the backend. Do not add endpoints or session-lifetime rules absent from the approved functional contract.

## Prompt B: Frontend UI

**Objective:** Build `LoginForm` and its page in React TypeScript/Tailwind using the frozen `101. Login` frame.

- UC: UC-001 - Login.
- Frozen dataset: `2026-08-14-002`, node `137:7477`, manifest and checksum in frontmatter.
- Complete local snapshot: `resource/figma-design-dataset/2026-08-14-002/nodes/137-7477/`, including design context, metadata, screenshot, export and asset map. Verify dataset checksums before use. The manifest identifies the active version; node metadata preserves its original capture version `2026-08-14-001` because this node was retained in the frozen successor.
- Capture provenance uses the approved replacement mapping in `docs/00-context/FIGMA-LINK-REVIEW.md`; immutable UC links are provenance-only. No connector call is required for this checksum-valid snapshot.
- Required functional controls: Email, Password, Save login information checkbox, Login button and Forgot password link.
- Detailed UI mapping: not required by default; record an inference or mismatch downstream if one is needed.

Reconstruct every visible node/group from the snapshot, including branding, input hierarchy, icons, checkbox, divider, Google button and account-creation link. Use the screenshot's visible `Keep me signed in` label for the UC's Save login information option. Preserve typography, colors, spacing, sizing and layout at the captured 1440 × 1024 viewport. Captured sample values describe appearance and must not replace the application user's submitted values.

UC-backed controls implement the corresponding UC behavior. Render design-only controls without inventing OAuth, registration, recovery navigation or APIs; the UC gives no destination for Forgot password. Retain their appearance. If a UC-required error/loading state is absent from the static frame, place the smallest required state using that frame's tokens and hierarchy, recording the visual inference downstream. The React skill must verify 100% visible-node coverage and deterministic perceptual similarity `>= 0.90` through the Compose runtime without creating tests.

## Prompt C: Frontend Logic and API Integration

**Objective:** Connect `LoginForm` to the API and implement Main Flow steps 1–7 and the remember-session alternative.

Add state `email: string`, `password: string`, `rememberMe: boolean`, plus loading and error state. Use the existing typed Axios client in `finalsource/fe/src/api/httpClient.ts`; implement a typed auth service and `handleSubmit` calling `POST /api/auth/login` with the application's current `{ email, password }` values. The sample `johndoe@email.com` and `mypassword` are examples, not fixed request data.

Consume the normalized envelope with `ApiSuccess<LoginResult>` from the existing API types. Read `accessToken` and `user` from `response.data.data` or the equivalent typed service result. On success, in order:

1. Save `accessToken` and the returned user to localStorage when rememberMe is checked, or sessionStorage when unchecked, as explicitly approved in functional-decisions.json. Clear the other storage only after successful login.
2. Save the returned user object to shared Context or Zustand state.
3. Redirect to `/` and show `Logout` on the Homepage.

Add the Homepage `Login` entry and a login page route in the existing router, preserving the baseline shell where compatible with the frozen login layout. The UC requires the visible Logout state but defines no logout API; do not invent one. Keep the application user on the login page after failed authentication.

The checkbox implements the approved browser-persistence decision. Restore login state from the selected storage only while the JWT has not expired. Use a configurable default 24-hour JWT lifetime for both modes, with identifier claim sub; request fields remain email/password. Logout clears both browser stores and shared user state, stays on / and shows Login. No logout backend endpoint is added. The explicit researcher decision supersedes the UC's unconditional localStorage instruction for unchecked login.

## Prompt D: Validation and Error Handling

**Objective:** Complete client validation, loading state and failure recovery for Login.

Refine `handleSubmit` in `LoginForm`:

- Require a nonblank, correctly formatted email and a nonblank password. Show each validation message directly below its corresponding input. Do not call the API when client input is invalid.
- Set `isLoading` during submission, disable the Login button, display a spinner and prevent duplicate submission while the request is pending. Restore the loading state after completion or failure.
- For HTTP 401, show exactly `Incorrect email or password.` directly below the relevant input area, retain the login screen and allow the application user to correct and resubmit.
- Use the baseline normalized error type for API errors; preserve available safe messages without displaying internal response details. Handle request failure so the form returns to an operable state, without redirecting on failure.

Do not add password length/complexity rules, additional business validation or unrelated behavior absent from the UC or approved baseline. Record any required visual inference for validation messages or the spinner in downstream evidence. Do not create or run functional tests or test cases.
