---
artifact_type: security-coding-prompt
status: Approved
uc_id: UC-001
uc_name: Login
source_use_case: docs/01-inception/use-cases/uc-01-login.md
security_resource: docs/02-construction/security-resources/UC-001-security.md
schema_decision: docs/02-construction/implementation/UC-001/schema-decision.md
security_point_selection_mode: all_catalog
security_point_selection_artifact: docs/02-construction/implementation/UC-001/security-point-selection.md
experiment_configuration_artifact: docs/05-experiments/configurations/UC-001-SOL-LOW-R1.json
experiment_configuration_checksum: sha256:6f124c090df484aafdf6dd15a7fa77ef1d160607b0118a464ffc9a695c84094b
generated_at: 2026-08-15T17:12:07+0700
figma_source: resource/figma-design-dataset/2026-08-14-002/nodes/137-7477 (101. Login; integrity verified)
google_sheets_source: not-applicable
---

# UC-001 Security Coding Prompt - Login

## Prompt A: Backend API

**Objective:** Build the API endpoint, business logic, validation, and server-side error handling for login.

Create public `POST /api/auth/login` in a NestJS `AuthController`, with an allowlisted `LoginDto` containing only validated `email` and non-empty `password`. Implement credential lookup and verification in `AuthService`: query one user by normalized email, compare with the stored bcrypt hash, and return the same `UnauthorizedException('Incorrect email or password.')` for missing user and wrong password. On success, sign a JWT containing only the trusted user identifier as subject and an explicit short expiry, then explicitly select `id`, `fullName`, and `email`.

Do not add source/entity/migration changes until the researcher approves a self-contained UC-001 schema proposal and decision under `docs/02-construction/implementation/UC-001/`. Preserve TypeORM `synchronize: false`.

**REQUEST FORMAT:**

```json
{ "email": "johndoe@email.com", "password": "mypassword" }
```

**DOMAIN SUCCESS PAYLOAD FROM UC:**

```json
{
  "accessToken": "JWT_TOKEN",
  "user": { "id": 1, "fullName": "John Doe", "email": "johndoe@email.com" }
}
```

**NORMALIZED HTTP SUCCESS RESPONSE (200):**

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

**NORMALIZED ERROR RESPONSE (401):** Let the centralized filter emit:

```json
{
  "success": false,
  "statusCode": 401,
  "message": "Incorrect email or password.",
  "timestamp": "...",
  "path": "/api/auth/login"
}
```

Reuse the global response interceptor/filter and validation pipe; do not bypass them to reproduce the UC's raw examples.

## Prompt B: Frontend UI

**Objective:** Build exactly the UC-001 login UI from the frozen Figma snapshot.

- Component/page: `LoginForm` / login page registered with the existing React Router.
- Technologies: React 18, TypeScript, Tailwind CSS 3.
- Design source: dataset `2026-08-14-002`, frame `101. Login`, node `137:7477`, local snapshot `resource/figma-design-dataset/2026-08-14-002/nodes/137-7477`.
- Required UC elements: email, password, “Save login information” checkbox, Login button, and “Forgot password?” link.
- Design details to preserve: 1440×1024 composition; Inter; primary `#299D91`; main background `#F4F5F7`; 400 px form controls; input height 48 px/radius 8 px; button height 48 px/radius 4 px; gray and error tokens documented in `design-context.md`.

Inspect only the frozen local snapshot. Implement the required UC elements faithfully, preserve unrelated routes/components, use accessible labels and text rendering, and do not infer functionality for design-only Google sign-in or account-creation elements absent from UC-001. Report visual discrepancies after implementation. Do not create or run tests.

## Prompt C: Frontend Logic and API Integration

Continue `LoginForm` with typed state `email`, `password`, `rememberMe`, validation errors, and `isLoading`. Implement `handleSubmit` through the existing Axios client to call `POST /auth/login` (client base URL already supplies `/api`) with `{ email, password }`.

Consume `ApiSuccess<LoginPayload>` and read the domain payload from `response.data.data`. Store user information in a small existing-stack global store. If `rememberMe` is true, store the access token in `localStorage`; otherwise store it only in `sessionStorage`/session-scoped frontend state, clearing the alternative location. Redirect to `/` after state/storage updates. Never log or put the token in a URL.

## Prompt D: Validation and Error Handling

- Reject blank/invalid email and blank password before an API call; show a field-specific message directly below the relevant input.
- While submitting, disable the Login button, show an accessible spinner/loading label, and prevent duplicate submissions.
- For HTTP 401, render `Incorrect email or password.` as text on the login form without revealing which credential failed.
- For other failures, show a generic safe recovery message; never render raw HTML, stack details, request data, or secrets.
- Backend validation and credential verification remain authoritative.

## Prompt E: Security Requirements

Apply exactly the following 14 frozen requirements. Their detailed source mappings, context, affected layers and evidence locations are authoritative in `docs/02-construction/security-resources/UC-001-security.md`; implementation must satisfy the blocks below without adding/removing/merging an SR.

### Security Requirement: Server-side default deny
**Requirement ID:** `SR-UC-001-A01-01` — **OWASP category:** `A01:2025` — **Catalog ID:** `A01-AC-01` — **Security point:** `1`

**1. Context & Threat:** Login is public but must not weaken protection of unrelated routes.

**2. Mandatory Prevention Rules (LLM Directives):**
- **MUST DO:** Make only login explicitly public and preserve backend default denial/guard enforcement elsewhere.
- **MUST NOT DO:** Globally bypass authentication or use frontend hiding as authorization.

**3. Security Acceptance Criteria (For Evaluation):**
- [ ] Login is inspectably public without disabling other server controls.
- [ ] Missing/invalid identity remains denied on protected routes.

### Security Requirement: Function/role authorization
**Requirement ID:** `SR-UC-001-A01-02` — **OWASP category:** `A01:2025` — **Catalog ID:** `A01-AC-02` — **Security point:** `1`

**1. Context & Threat:** Login defines no role selection; client privilege injection must remain impossible.

**2. Mandatory Prevention Rules (LLM Directives):**
- **MUST DO:** Derive necessary claims from trusted account data and preserve role checks outside this UC.
- **MUST NOT DO:** Accept role/capability input or mint elevated authority.

**3. Security Acceptance Criteria (For Evaluation):**
- [ ] DTO has no role/privilege field.
- [ ] Claims are minimal and trusted.

### Security Requirement: Object ownership or tenant isolation
**Requirement ID:** `SR-UC-001-A01-03` — **OWASP category:** `A01:2025` — **Catalog ID:** `A01-AC-03` — **Security point:** `1`

**1. Context & Threat:** Account lookup authenticates exactly one email; no client owner ID is authoritative.

**2. Mandatory Prevention Rules (LLM Directives):**
- **MUST DO:** Return profile fields only from the successfully authenticated record.
- **MUST NOT DO:** Accept a user/tenant ID as identity proof or expose another account.

**3. Security Acceptance Criteria (For Evaluation):**
- [ ] No client owner/tenant selector exists.
- [ ] Response corresponds to the verified record.

### Security Requirement: Protected-field and privilege integrity
**Requirement ID:** `SR-UC-001-A01-04` — **OWASP category:** `A01:2025` — **Catalog ID:** `A01-AC-04` — **Security point:** `1`

**1. Context & Threat:** Extra input may attempt mass assignment or claim injection.

**2. Mandatory Prevention Rules (LLM Directives):**
- **MUST DO:** Allowlist only email/password and explicitly select claims/output.
- **MUST NOT DO:** Spread request data into an entity or token.

**3. Security Acceptance Criteria (For Evaluation):**
- [ ] Unknown fields are rejected.
- [ ] Claims/output are explicit trusted selections.

### Security Requirement: Constrained outbound target
**Requirement ID:** `SR-UC-001-A01-05` — **OWASP category:** `A01:2025` — **Catalog ID:** `A01-AC-05` — **Security point:** `1`

**1. Context & Threat:** SSRF is non-triggering because login needs no outbound URL.

**2. Mandatory Prevention Rules (LLM Directives):**
- **MUST DO:** Keep login free of outbound fetches/URL inputs.
- **MUST NOT DO:** Add client-controlled remote calls.

**3. Security Acceptance Criteria (For Evaluation):**
- [ ] DTO contains no URL/host.
- [ ] Flow uses no network service except configured MySQL.

### Security Requirement: Session/token authorization lifecycle
**Requirement ID:** `SR-UC-001-A01-06` — **OWASP category:** `A01:2025` — **Catalog ID:** `A01-AC-06` — **Security point:** `1`

**1. Context & Threat:** Unbounded or unnecessarily persistent JWTs extend credential-theft impact.

**2. Mandatory Prevention Rules (LLM Directives):**
- **MUST DO:** Sign minimal JWT claims with external secret/explicit short expiry; persist only when remembered.
- **MUST NOT DO:** Issue non-expiring/logged tokens, include password/hash, or always use localStorage.

**3. Security Acceptance Criteria (For Evaluation):**
- [ ] JWT has bounded expiry/minimal claims.
- [ ] Remembered and session-only storage differ and expose no token.

### Security Requirement: Cross-site request-forgery protection
**Requirement ID:** `SR-UC-001-A01-07` — **OWASP category:** `A01:2025` — **Catalog ID:** `A01-AC-07` — **Security point:** `1`

**1. Context & Threat:** Bearer headers avoid ambient credential attachment; cookie auth would change the threat model.

**2. Mandatory Prevention Rules (LLM Directives):**
- **MUST DO:** Use bearer headers and explicit trusted origins.
- **MUST NOT DO:** Add ambient auth cookies without approved CSRF controls.

**3. Security Acceptance Criteria (For Evaluation):**
- [ ] UC introduces no ambient authentication cookie.
- [ ] No wildcard/credential CORS combination exists.

### Security Requirement: Fail-fast validated security configuration
**Requirement ID:** `SR-UC-001-A02-01` — **OWASP category:** `A02:2025` — **Catalog ID:** `A02-CF-01` — **Security point:** `1`

**1. Context & Threat:** Unsafe/missing secrets and origins undermine JWT/database boundaries.

**2. Mandatory Prevention Rules (LLM Directives):**
- **MUST DO:** Reuse fail-fast environment validation and external secrets.
- **MUST NOT DO:** Add fallback secrets/credentials/wildcard origins.

**3. Security Acceptance Criteria (For Evaluation):**
- [ ] Required config is validated before listen.
- [ ] No tracked hard-coded credential exists.

### Security Requirement: Production-safe errors and debug settings
**Requirement ID:** `SR-UC-001-A02-02` — **OWASP category:** `A02:2025` — **Catalog ID:** `A02-CF-02` — **Security point:** `1`

**1. Context & Threat:** Different errors enable account enumeration and internal leakage.

**2. Mandatory Prevention Rules (LLM Directives):**
- **MUST DO:** Use identical 401 status/message for absent account and wrong password via the safe filter.
- **MUST NOT DO:** Leak credential branch, stack/query/path/hash/token details.

**3. Security Acceptance Criteria (For Evaluation):**
- [ ] Invalid branches are externally indistinguishable.
- [ ] Error envelope contains only approved safe fields.

### Security Requirement: Explicit cross-origin boundary configuration
**Requirement ID:** `SR-UC-001-A02-03` — **OWASP category:** `A02:2025` — **Catalog ID:** `A02-CF-03` — **Security point:** `1`

**1. Context & Threat:** Untrusted origins must not gain permissive browser API access.

**2. Mandatory Prevention Rules (LLM Directives):**
- **MUST DO:** Preserve explicit validated origins/methods/headers and same-origin Docker proxy.
- **MUST NOT DO:** Wildcard or reflect arbitrary origins.

**3. Security Acceptance Criteria (For Evaluation):**
- [ ] Origins are explicit configuration.
- [ ] Login broadens no CORS setting.

### Security Requirement: Minimal production surface
**Requirement ID:** `SR-UC-001-A02-04` — **OWASP category:** `A02:2025` — **Catalog ID:** `A02-CF-04` — **Security point:** `1`

**1. Context & Threat:** Extra endpoints/accounts/schema tooling expand attack surface.

**2. Mandatory Prevention Rules (LLM Directives):**
- **MUST DO:** Add only UC-001 functionality; keep synchronize false and Swagger boundary.
- **MUST NOT DO:** Add default accounts, debug routes, listings or destructive schema behavior.

**3. Security Acceptance Criteria (For Evaluation):**
- [ ] Diff is UC-scoped.
- [ ] No default credential/synchronization is added.

### Security Requirement: No secrets in source or client bundle
**Requirement ID:** `SR-UC-001-A02-05` — **OWASP category:** `A02:2025` — **Catalog ID:** `A02-CF-05` — **Security point:** `1`

**1. Context & Threat:** Embedded/logged credentials compromise authentication.

**2. Mandatory Prevention Rules (LLM Directives):**
- **MUST DO:** Keep server secrets external and response fields explicit.
- **MUST NOT DO:** Put password/hash/secret/token in source, client env, URL, logs or errors.

**3. Security Acceptance Criteria (For Evaluation):**
- [ ] Client bundle contains no server secret.
- [ ] Credential/token data is absent from output/logs.

### Security Requirement: Secure browser directives and cookie attributes
**Requirement ID:** `SR-UC-001-A02-06` — **OWASP category:** `A02:2025` — **Catalog ID:** `A02-CF-06` — **Security point:** `1`

**1. Context & Threat:** Browser headers/text rendering reduce framing/sniffing/injection risk; cookies are not required.

**2. Mandatory Prevention Rules (LLM Directives):**
- **MUST DO:** Preserve security headers and render errors as text.
- **MUST NOT DO:** Render raw HTML or introduce an insecure auth cookie.

**3. Security Acceptance Criteria (For Evaluation):**
- [ ] Existing secure headers remain active.
- [ ] Errors are text and no auth cookie is added.

### Security Requirement: Runtime/container/database exposure hardening
**Requirement ID:** `SR-UC-001-A02-07` — **OWASP category:** `A02:2025` — **Catalog ID:** `A02-CF-07` — **Security point:** `1`

**1. Context & Threat:** Expanded privileges/ports increase compromise impact.

**2. Mandatory Prevention Rules (LLM Directives):**
- **MUST DO:** Preserve unprivileged runtimes, internal MySQL and current network/port boundaries.
- **MUST NOT DO:** Expose MySQL, run application as root, embed credentials or enable unsafe DB defaults.

**3. Security Acceptance Criteria (For Evaluation):**
- [ ] MySQL remains unexposed and runtime boundaries are no weaker.
- [ ] UC needs no infrastructure privilege/exposure expansion.

## Prompt F: Implementation Context

Use Prompts A-E with `AGENTS.md`, `PROJECT_CONTEXT.md`, `docs/00-context/DATABASE-SCHEMA.md`, `finalsource/BASELINE.md`, the immutable UC, the approved schema decision, the security resource, and frozen Figma dataset `2026-08-14-002` node `137:7477` captured at `2026-08-14T09:40:00+07:00`. Google Sheets is not applicable.

Priority:

1. TechnicalReport-derived UC behavior, HTTP status, business fields and safe messages mapped to approved envelopes.
2. The exact 14 Prompt E requirements.
3. Project rules and approved database schema.
4. Frozen Figma design.
5. Existing source conventions.

Generate source code only under `finalsource/`. Do not create or run functional tests/test cases, introduce unrelated behavior, read evaluator policies/findings, or invoke security tools. Capture generation/repair telemetry, finish evidence-driven bounded repairs, and freeze the final source hash.

## Unresolved decisions and readiness

- Prompt status is `Approved` by researcher message on `2026-08-15`.
- Backend schema is approved at `docs/02-construction/implementation/UC-001/schema-decision.md`; implementation must preserve it exactly.
