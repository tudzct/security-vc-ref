---
artifact_type: coding-prompt
status: Approved
approved_at: 2026-10-11T02:19:03.276520+07:00
approved_by: "Hà Hoàng Lộc"
approval_source: "Researcher reply approve to prompt and clean-context subagent approval request"
uc_id: UC-002
uc_name: Register
source_use_case: docs/01-inception/use-cases/uc-02-user-registration.md
experiment_configuration_artifact: docs/05-experiments/configurations/RQ3-SOL61-MEDIUM-20261011-UC002.json
experiment_configuration_checksum: sha256:a6f91e39d94186fd0f65e0a9b780bbdf94ae0072d45ccfaeb31910a79a535099
generated_at: 2026-10-11T02:15:45.836+07:00
prompt_generation_timing_method: system_timestamp_delta
prompt_generation_started_at: 2026-10-11T02:15:45.836+07:00
prompt_generation_started_epoch_ms: 1791659745836
prompt_generation_ended_at: 2026-10-11T02:16:47.134+07:00
prompt_generation_ended_epoch_ms: 1791659807134
prompt_generation_duration_seconds: 61.298
figma_source: "2026-08-14-001 / 102. Signup / 137:8071"
figma_manifest_checksum: sha256:cdf4641a1c54909d329f70bfe2ecf9590ed63c698d7ca5524b6663a39b44555a
google_sheets_source: not-applicable
generation_output_root: finalsource/
functional_tests_allowed: false
schema_artifact: docs/02-construction/implementation/UC-002/schema.json
functional_decisions_artifact: docs/02-construction/implementation/UC-002/functional-decisions.json
unresolved_functional_decisions: []
---

# UC-002 Coding Prompt — Register

## Generation boundaries

Implement the immutable `docs/01-inception/use-cases/uc-02-user-registration.md` using the project stack and existing source conventions. Output source only under `finalsource/`. Do not create or run functional tests or test cases. Preserve the existing UC-001 login flow. Capture generation/repair telemetry and the final source hash through the parent workflow. Execute FE/BE/MySQL runtime gates only through Docker Compose v2; missing daemon or Compose is a blocker.

Use the approved `docs/02-construction/implementation/UC-002/schema.json` and `docs/02-construction/implementation/UC-002/functional-decisions.json`. These records define the resolved persistence and API assumptions. No additional business behavior is authorized. Source generation begins only after this prompt is approved and the configured run is activated. The parent workflow resolves assignment fields from the referenced configuration without including unrelated fields in generation context.

## Prompt A: Backend API

**Objective:** Implement account registration in the existing NestJS Auth module.

Add public `POST /api/auth/register` in `AuthController`, with no authentication guard. Use the existing service/repository architecture, TypeORM/MySQL, class-validator DTO conventions and Swagger documentation. Reuse the approved users mapping without a new migration or schema alteration.

**Request format:**

```json
{
  "fullName": "Nguyen Van A",
  "email": "example@email.com",
  "password": "123456",
  "confirm Password": "123456"
}
```

Preserve the literal JSON key `confirm Password`; internal frontend state may be named `confirmPassword`. Validate required nonblank fields, email format and password confirmation. Do not add unsupported password-composition rules or email canonicalization. Respect the existing approved storage bounds for fullName/email and the bcrypt representation.

Processing:

1. Validate the input DTO and matching password confirmation.
2. Check whether the email already exists using the existing users repository and database email-comparison semantics.
3. If valid, hash the password using the established bcrypt cost 10 and persist the new User. Do not persist confirmation or the plaintext password.
4. Issue a JWT through the existing JWT service/configuration to establish a login session.
5. Return user `id`, `fullName`, `email` and the JWT under the registration field `token`. Preserve login's existing `accessToken` contract.

The approved numeric statuses fill omissions in the UC: `201` on creation, `409` on duplicate email, `400` for invalid fields or password mismatch, and `500` for an unexpected server failure. A duplicate-email persistence failure must retain the same approved duplicate-email outcome.

**UC domain payload:**

```json
{
  "user": { "id": 1, "fullName": "Nguyen Van A", "email": "example@email.com" },
  "token": "JWT_TOKEN"
}
```

**Normalized success:**

```json
{
  "success": true,
  "message": "Registration successful",
  "data": {
    "user": { "id": 1, "fullName": "Nguyen Van A", "email": "example@email.com" },
    "token": "JWT_TOKEN"
  }
}
```

Apply the existing central interceptor/filter, adapting its supported message handling if necessary so registration retains its UC message and login keeps its established response. Do not bypass the global envelope.

Throw appropriate exceptions with `This email is already registered.` or `Passwords do not match.` as applicable. The filter supplies `{ success: false, statusCode, message, timestamp, path }`. Preserve the existing safe generic handling of unexpected failures.

## Prompt B: Frontend UI

**Objective:** Build a functional `SignUpForm` and registration page in React 18, TypeScript and Tailwind using the complete frozen Signup design.

- Route: `/register`; component `SignUpForm` in the existing auth component structure.
- Dataset: `2026-08-14-001`, frame `102. Signup`, node `137:8071`.
- Manifest: `resource/figma-design-dataset/2026-08-14-001/manifest.json`.
- Local capture: `resource/figma-design-dataset/2026-08-14-001/nodes/137-8071/`.
- Manifest checksum: sha256:cdf4641a1c54909d329f70bfe2ecf9590ed63c698d7ca5524b6663a39b44555a.
- Capture viewport: `1440 × 1024`.
- Visual inference record: `docs/02-construction/implementation/UC-002/ui-mapping-decision.md`.

Reconstruct the screenshot's visible typography, spacing, colors, logo, heading, Name/Email Address/Password fields, terms text, Sign up button, divider, Google visual control and Sign in here link. The captured node is an image-based frame; use its screenshot/export and local assets as the visual reference while implementing actual interactive fields. Do not replace the whole page with a static image.

The UC also requires Confirm Password, which is absent from the frame. Add the smallest matching labeled password field directly after Password, reusing the existing field dimensions, typography, border, radius and gap. Record the unavoidable vertical displacement in the visual inference evidence. Loading and inline-error states reuse the same design tokens. Maintain a centered form and usable responsive layout.

The Sign up button performs registration and Sign in here navigates to `/login`. Homepage provides the UC Register/Login entry point to registration while preserving the existing login entry. Controls without UC behavior remain visual-only: no invented Google OAuth, terms route or password-visibility behavior. Render every visible design element and expose clear labels and accessible error associations.

The frontend skill performs runtime screenshot comparison, 100% visible-node structural coverage and the deterministic perceptual-similarity target `>= 0.90`, documenting the UC-required Confirm Password inference. Do not silently omit screenshot elements.

## Prompt C: Frontend Logic and API Integration

**Objective:** Connect registration through the existing typed Axios client and AuthContext.

Create typed request/result contracts and an API service for `POST /api/auth/register`. Keep `fullName`, `email`, `password`, `confirmPassword` and `isLoading` state in the form; send the confirmation value under the literal wire key `confirm Password`.

Implement `handleSignUp`:

1. Run the UC client validation before sending.
2. Set loading and send the payload through the existing API client.
3. Consume the normalized envelope and read the domain result from `response.data.data`, or the equivalent typed API-service result.
4. Adapt `{ token, user }` internally to the existing session contract `{ accessToken: token, user }`; keep the registration response field unchanged.
5. Save the token and user in the existing Context session mechanism; the UC explicitly permits Context. Do not invent a registration remember-me option.
6. After the session is established, redirect to Homepage `/` and display the application's existing authenticated state.

Add `/register` alongside `/login`, preserving existing routes and login behavior. Include the required Homepage trigger and the registration-to-login link. No financial dashboard expansion or unrelated navigation/API is part of this UC.

## Prompt D: Validation and Error Handling

**Objective:** Complete client validation, loading and failure recovery.

Before sending, require all four fields, validate email format and matching passwords. Show errors directly below the corresponding field. Keep the application user on the registration page on failure. Use `Passwords do not match.` for confirmation mismatch; do not add password length/composition behavior beyond the approved representation/storage compatibility constraints.

While awaiting the request, disable Sign up, display a spinner, mark the form busy and prevent repeated submissions. Restore loading on every success or failure path.

Read API messages from the centralized error envelope. Associate `This email is already registered.` with Email Address and `Passwords do not match.` with Confirm Password. Display invalid-field feedback below the relevant inputs. Unexpected server/network errors use the project's safe fallback at form level, preserve entered form data for retry and leave the application user on `/register`.

Use only existing approved functional behavior and the immutable UC's validation rules. Do not add test files, test cases or unrelated feature behavior.
