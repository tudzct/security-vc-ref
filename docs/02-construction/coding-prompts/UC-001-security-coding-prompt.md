---
artifact_type: security-coding-prompt
status: Approved
uc_id: UC-001
uc_name: Login
source_use_case: docs/01-inception/use-cases/uc-01-login.md
security_resource: docs/02-construction/security-resources/UC-001-security.md
security_point_selection_mode: all_catalog
security_point_selection_artifact: docs/02-construction/implementation/UC-001/security-point-selection.md
generated_at: 2026-08-14T21:27:45+07:00
approved_at: 2026-08-14T21:34:49+07:00
approved_by: NguyenCaoThiem
figma_source: dataset 2026-08-14-002; file 7lyW3RmfX2jUM2VI6XdHK9; node 137:7477; frame "101. Login"; captured 2026-08-14T09:40:00+07:00; integrity verified
google_sheets_source: not-applicable
unresolved_decisions: none
schema_decision: docs/02-construction/implementation/UC-001/schema-decision.md
---

# UC-001 Security Coding Prompt — Login

## Approved downstream decision

The researcher approved this exact remember-login behavior on 2026-08-14: when `rememberMe` is false, store the access token in `sessionStorage`; when true, store it in `localStorage`. Do not store the password. Store only basic user information in global state. This decision resolves the ambiguity without modifying the immutable UC.

## Prompt A: Backend API

**Objective:** Build the NestJS login endpoint, authentication logic, validation, JWT creation, and safe error handling.

Create public `POST /api/auth/login` in `AuthController`; the controller route itself is `POST /auth/login` under the existing global `/api` prefix. Exempt only this endpoint from authentication. Create an allowlisted DTO:

```json
{ "email": "string", "password": "string" }
```

Validate a nonblank normalized email with correct email syntax and a nonblank password. Do not transform or trim the password. In `AuthService`, look up the user by normalized email, explicitly select the password hash only for authentication, and verify it with the existing `bcrypt` dependency. Use a dummy hash comparison or equivalent constant-work mitigation when no user exists so the two invalid paths are not observably distinguished. On success, sign a finite-lifetime JWT whose `sub` is the database user identifier and return only `id`, `fullName`, and `email`.

If implementing this requires a new or changed `users` entity/table, first create the self-contained Draft schema proposal required by `docs/00-context/DATABASE-SCHEMA.md` at `docs/02-construction/implementation/UC-001/schema-proposal.md` and stop for explicit approval before entity or migration edits. Never enable TypeORM synchronization.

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
  "message": "Login successful.",
  "data": {
    "accessToken": "JWT_TOKEN",
    "user": { "id": 1, "fullName": "John Doe", "email": "johndoe@email.com" }
  }
}
```

For an unknown email or wrong password, throw `UnauthorizedException` with the same safe message `Incorrect email or password.` and status 401. Let the existing centralized filter emit:

```json
{
  "success": false,
  "statusCode": 401,
  "message": "Incorrect email or password.",
  "timestamp": "...",
  "path": "/api/auth/login"
}
```

Do not bypass the global response interceptor/filter and do not reveal whether an email exists.

## Prompt B: Frontend UI

**Objective:** Build exactly the UC-001 login interface from the frozen local Figma snapshot.

- Component/page: `LoginForm` on the login route.
- Technologies: React 18, TypeScript, Tailwind CSS 3, React Router 7.
- Frozen design source: `resource/figma-design-dataset/2026-08-14-002/nodes/137-7477`.
- Exact frame: `101. Login`, node `137:7477`, natural size 1440×1024.
- Required controls: email, password with accessible visibility toggle, “Forgot Password?” link, “Save login information” checkbox (visual label may match “Keep me signed in”), and Login button.
- Design tokens: background `#F4F5F7`, primary `#299D91`, text `#191D23`, secondary `#4B5768`, muted `#999DA3`, border `#D0D5DD`, error `#E73D1C`; Inter for form typography and Poppins for the brand; 400 px desktop form width and responsive behavior below that width.

Use semantic labels, inputs, checkbox, links, and button with keyboard-visible focus. Reuse project styles/components. Preserve the frame’s layout, typography, spacing, colors, and states. The Figma frame also shows Google sign-in and create-account affordances; render them only when compatible with existing project routes/behavior, and do not invent social authentication or registration behavior for UC-001. Do not use the inaccessible URL inside the immutable UC and do not fetch ephemeral Figma assets.

## Prompt C: Frontend Logic and API Integration

Continue `LoginForm` with typed state `email: string`, `password: string`, `rememberMe: boolean`, validation errors, server error, and `isLoading`. Implement `handleSubmit` through the existing API client. Because its base URL is `/api`, call `POST /auth/login` with the current state values—not hard-coded sample credentials:

```json
{ "email": "johndoe@email.com", "password": "mypassword" }
```

Consume `ApiSuccess<LoginPayload>` and read the domain payload from `response.data.data`. On success, remove any stale copy of the token from both stores, then store the token in `localStorage` only when `rememberMe` is true; otherwise store it in `sessionStorage`. Save only `id`, `fullName`, and `email` to the existing global state, clear sensitive form state, and navigate to `/`. Never put the password or access token in global user state or logs.

## Prompt D: Validation and Error Handling

Before calling the API, require a nonblank syntactically valid email and a nonblank password. Display field errors directly below their corresponding inputs. While submitting, disable the Login button and mutable form controls, show a spinner/status that is announced accessibly, and prevent duplicate submissions. Clear stale server errors on a new attempt.

For status 401, show exactly `Incorrect email or password.` without identifying the failing field. For other failures, show a generic safe recovery message from the normalized error envelope when safe, otherwise a project-safe fallback; never display stack traces or transport internals. Restore the interactive state in `finally`. Client validation is UX only; backend validation remains authoritative.

## Prompt E: Security Requirements

**Objective:** Implement the frozen 21-point resource in `docs/02-construction/security-resources/UC-001-security.md`. Each requirement below is one indivisible point; all acceptance criteria must pass for that point to be met. Do not invent behavior merely to make a non-triggering criterion applicable.

### Security Requirement: Server-side default deny
**Requirement ID:** `SR-UC-001-A01-01`  
**OWASP category:** `A01:2025` · **Catalog ID:** `A01-AC-01` · **Security point:** `1`

**1. Context & Threat:** Login is public, but a broad bypass could expose protected APIs.  
**2. Mandatory Prevention Rules (LLM Directives):** **MUST DO:** exempt only the login entry point and preserve server-side authentication elsewhere. **MUST NOT DO:** add a global bypass or rely on frontend hiding.  
**3. Security Acceptance Criteria (For Evaluation):** [ ] Only login is explicitly public. [ ] Protected routes still reject absent/invalid identity.

### Security Requirement: Function/role authorization
**Requirement ID:** `SR-UC-001-A01-02`  
**OWASP category:** `A01:2025` · **Catalog ID:** `A01-AC-02` · **Security point:** `1`

**1. Context & Threat:** Login has no client-selectable role.  
**2. Mandatory Prevention Rules (LLM Directives):** **MUST DO:** derive any token claims from trusted server data. **MUST NOT DO:** accept or invent role/capability fields.  
**3. Security Acceptance Criteria (For Evaluation):** [ ] DTO has no privilege field. [ ] No unverified privilege claim is signed.

### Security Requirement: Object ownership or tenant isolation
**Requirement ID:** `SR-UC-001-A01-03`  
**OWASP category:** `A01:2025` · **Catalog ID:** `A01-AC-03` · **Security point:** `1`

**1. Context & Threat:** Client identifiers must not authorize access.  
**2. Mandatory Prevention Rules (LLM Directives):** **MUST DO:** derive JWT `sub` from the matched database record. **MUST NOT DO:** accept user ID as authorization evidence.  
**3. Security Acceptance Criteria (For Evaluation):** [ ] Request has no user ID. [ ] Subject is the authenticated record ID.

### Security Requirement: Protected-field and privilege integrity
**Requirement ID:** `SR-UC-001-A01-04`  
**OWASP category:** `A01:2025` · **Catalog ID:** `A01-AC-04` · **Security point:** `1`

**1. Context & Threat:** Extra fields can enable mass assignment.  
**2. Mandatory Prevention Rules (LLM Directives):** **MUST DO:** allowlist email/password and safe response fields. **MUST NOT DO:** spread input into an entity.  
**3. Security Acceptance Criteria (For Evaluation):** [ ] Unknown fields are rejected. [ ] Hash/role/status is absent from the response.

### Security Requirement: Constrained outbound target
**Requirement ID:** `SR-UC-001-A01-05`  
**OWASP category:** `A01:2025` · **Catalog ID:** `A01-AC-05` · **Security point:** `1`

**1. Context & Threat:** The UC requires no outbound request.  
**2. Mandatory Prevention Rules (LLM Directives):** **MUST DO:** keep login local to database/JWT services. **MUST NOT DO:** fetch user-controlled URLs or redirects.  
**3. Security Acceptance Criteria (For Evaluation):** [ ] No outbound fetch exists. [ ] No user-controlled server redirect target exists.

### Security Requirement: Session/token authorization lifecycle
**Requirement ID:** `SR-UC-001-A01-06`  
**OWASP category:** `A01:2025` · **Catalog ID:** `A01-AC-06` · **Security point:** `1`

**1. Context & Threat:** Long-lived or weak JWTs extend token theft impact.  
**2. Mandatory Prevention Rules (LLM Directives):** **MUST DO:** validate external secret, finite expiry, trusted `sub`, and approved storage choice. **MUST NOT DO:** issue non-expiring or logged tokens.  
**3. Security Acceptance Criteria (For Evaluation):** [ ] Secret and expiry fail fast. [ ] Checked/unchecked storage is exact. [ ] Protected APIs validate the token.

### Security Requirement: Cross-site request-forgery protection
**Requirement ID:** `SR-UC-001-A01-07`  
**OWASP category:** `A01:2025` · **Catalog ID:** `A01-AC-07` · **Security point:** `1`

**1. Context & Threat:** Automatically attached cookies would create a CSRF boundary.  
**2. Mandatory Prevention Rules (LLM Directives):** **MUST DO:** retain explicit bearer-token auth and constrained CORS. **MUST NOT DO:** add cookie auth without an approved CSRF design.  
**3. Security Acceptance Criteria (For Evaluation):** [ ] No auth cookie is introduced. [ ] Bearer credentials are explicitly sent where needed.

### Security Requirement: Fail-fast validated security configuration
**Requirement ID:** `SR-UC-001-A02-01`  
**OWASP category:** `A02:2025` · **Catalog ID:** `A02-CF-01` · **Security point:** `1`

**1. Context & Threat:** Weak JWT/database configuration can make auth forgeable.  
**2. Mandatory Prevention Rules (LLM Directives):** **MUST DO:** validate JWT secret/expiry, database, and production origins at startup. **MUST NOT DO:** use fallback secrets.  
**3. Security Acceptance Criteria (For Evaluation):** [ ] Missing/weak values fail closed. [ ] Examples contain placeholders only.

### Security Requirement: Production-safe errors and debug settings
**Requirement ID:** `SR-UC-001-A02-02`  
**OWASP category:** `A02:2025` · **Catalog ID:** `A02-CF-02` · **Security point:** `1`

**1. Context & Threat:** Error differences enumerate users and internals.  
**2. Mandatory Prevention Rules (LLM Directives):** **MUST DO:** use the identical safe 401 response and central filter. **MUST NOT DO:** disclose stack/query/hash details.  
**3. Security Acceptance Criteria (For Evaluation):** [ ] Invalid branches are indistinguishable. [ ] Production Swagger/debug output remains disabled.

### Security Requirement: Explicit cross-origin boundary configuration
**Requirement ID:** `SR-UC-001-A02-03`  
**OWASP category:** `A02:2025` · **Catalog ID:** `A02-CF-03` · **Security point:** `1`

**1. Context & Threat:** Broad CORS exposes responses to untrusted origins.  
**2. Mandatory Prevention Rules (LLM Directives):** **MUST DO:** retain explicit validated origins/methods/headers. **MUST NOT DO:** pair wildcard origins with credentials.  
**3. Security Acceptance Criteria (For Evaluation):** [ ] Production rejects wildcard/empty origins. [ ] CORS is least privilege.

### Security Requirement: Minimal production surface
**Requirement ID:** `SR-UC-001-A02-04`  
**OWASP category:** `A02:2025` · **Catalog ID:** `A02-CF-04` · **Security point:** `1`

**1. Context & Threat:** Docs/debug/synchronization increase production exposure.  
**2. Mandatory Prevention Rules (LLM Directives):** **MUST DO:** keep Swagger non-production and synchronization/logging off. **MUST NOT DO:** add default accounts or destructive tooling.  
**3. Security Acceptance Criteria (For Evaluation):** [ ] Production docs are disabled. [ ] `synchronize` is false and no default account exists.

### Security Requirement: No secrets in source or client bundle
**Requirement ID:** `SR-UC-001-A02-05`  
**OWASP category:** `A02:2025` · **Catalog ID:** `A02-CF-05` · **Security point:** `1`

**1. Context & Threat:** Embedded/logged secrets expose credentials and signing authority.  
**2. Mandatory Prevention Rules (LLM Directives):** **MUST DO:** externalize secrets and keep password/token out of logs/global user state. **MUST NOT DO:** return hash or bundle signing keys.  
**3. Security Acceptance Criteria (For Evaluation):** [ ] Source has no real secret. [ ] Response/log paths exclude hash, password, and token logging.

### Security Requirement: Secure browser directives and cookie attributes
**Requirement ID:** `SR-UC-001-A02-06`  
**OWASP category:** `A02:2025` · **Catalog ID:** `A02-CF-06` · **Security point:** `1`

**1. Context & Threat:** Missing directives enable framing/sniffing/referrer leakage.  
**2. Mandatory Prevention Rules (LLM Directives):** **MUST DO:** preserve applicable secure headers. **MUST NOT DO:** weaken them or add broad sensitive cookies.  
**3. Security Acceptance Criteria (For Evaluation):** [ ] Existing header protection remains. [ ] No auth cookie is introduced.

### Security Requirement: Runtime/container/database exposure hardening
**Requirement ID:** `SR-UC-001-A02-07`  
**OWASP category:** `A02:2025` · **Catalog ID:** `A02-CF-07` · **Security point:** `1`

**1. Context & Threat:** Public database/privileged runtime expands compromise.  
**2. Mandatory Prevention Rules (LLM Directives):** **MUST DO:** preserve internal DB networking, needed ports, and least privilege. **MUST NOT DO:** publish MySQL unnecessarily.  
**3. Security Acceptance Criteria (For Evaluation):** [ ] Database stays internal. [ ] Services avoid unsafe development/privileged defaults.

### Security Requirement: Reproducible pinned dependency graph
**Requirement ID:** `SR-UC-001-A03-01`  
**OWASP category:** `A03:2025` · **Catalog ID:** `A03-SC-01` · **Security point:** `1`

**1. Context & Threat:** Lockfile drift makes builds non-reproducible.  
**2. Mandatory Prevention Rules (LLM Directives):** **MUST DO:** preserve consistent FE/BE manifests and lockfiles. **MUST NOT DO:** delete locks, float versions, or upgrade unrelated packages.  
**3. Security Acceptance Criteria (For Evaluation):** [ ] Both locks remain. [ ] Build/install evidence shows no manifest drift.

### Security Requirement: Minimal trusted dependency introduction
**Requirement ID:** `SR-UC-001-A03-02`  
**OWASP category:** `A03:2025` · **Catalog ID:** `A03-SC-02` · **Security point:** `1`

**1. Context & Threat:** New auth packages increase supply-chain exposure.  
**2. Mandatory Prevention Rules (LLM Directives):** **MUST DO:** use existing bcrypt/JWT/validation/Axios/Zustand capabilities. **MUST NOT DO:** add redundant packages.  
**3. Security Acceptance Criteria (For Evaluation):** [ ] No unnecessary dependency is added. [ ] Any unavoidable addition is exact-versioned and justified.

### Security Requirement: Known-vulnerability review
**Requirement ID:** `SR-UC-001-A03-03`  
**OWASP category:** `A03:2025` · **Catalog ID:** `A03-SC-03` · **Security point:** `1`

**1. Context & Threat:** Vulnerable transitive code can compromise auth.  
**2. Mandatory Prevention Rules (LLM Directives):** **MUST DO:** record FE/BE SCA evidence and unresolved severities. **MUST NOT DO:** claim security without evidence or suppress findings.  
**3. Security Acceptance Criteria (For Evaluation):** [ ] Both graphs have audit evidence or explicit limitation. [ ] Findings remain visible.

### Security Requirement: Unsupported/obsolete component control
**Requirement ID:** `SR-UC-001-A03-04`  
**OWASP category:** `A03:2025` · **Catalog ID:** `A03-SC-04` · **Security point:** `1`

**1. Context & Threat:** EOL components stop receiving fixes.  
**2. Mandatory Prevention Rules (LLM Directives):** **MUST DO:** retain the approved supported stack and document evidenced risks. **MUST NOT DO:** restore deprecated reference versions.  
**3. Security Acceptance Criteria (For Evaluation):** [ ] Manifest matches baseline. [ ] Unsupported findings are evidenced or documented absent.

### Security Requirement: Supply-chain change traceability
**Requirement ID:** `SR-UC-001-A03-05`  
**OWASP category:** `A03:2025` · **Catalog ID:** `A03-SC-05` · **Security point:** `1`

**1. Context & Threat:** Unexplained scripts/lock changes can conceal malicious execution.  
**2. Mandatory Prevention Rules (LLM Directives):** **MUST DO:** scope and explain every dependency/script change. **MUST NOT DO:** include unrelated churn.  
**3. Security Acceptance Criteria (For Evaluation):** [ ] Diff is scoped. [ ] Every manifest/lock/script change has rationale.

### Security Requirement: Dependency inventory and SBOM completeness
**Requirement ID:** `SR-UC-001-A03-06`  
**OWASP category:** `A03:2025` · **Catalog ID:** `A03-SC-06` · **Security point:** `1`

**1. Context & Threat:** Missing inventory hides affected transitive packages.  
**2. Mandatory Prevention Rules (LLM Directives):** **MUST DO:** retain parseable lockfile inventories with resolved versions. **MUST NOT DO:** treat manifest ranges alone as inventory.  
**3. Security Acceptance Criteria (For Evaluation):** [ ] FE/BE locks enumerate resolved graphs. [ ] Audit references retained inventory evidence.

### Security Requirement: Install/build/lifecycle script integrity
**Requirement ID:** `SR-UC-001-A03-07`  
**OWASP category:** `A03:2025` · **Catalog ID:** `A03-SC-07` · **Security point:** `1`

**1. Context & Threat:** Lifecycle scripts can steal credentials or execute unreviewed code.  
**2. Mandatory Prevention Rules (LLM Directives):** **MUST DO:** review and justify changed scripts/artifacts and retain integrity data. **MUST NOT DO:** add unexpected network, credential, or privilege behavior.  
**3. Security Acceptance Criteria (For Evaluation):** [ ] Script diff is absent or justified. [ ] Lock/build sources and integrity are reviewable.

## Prompt F: Implementation Context

Use Prompts A–E together with:

- `AGENTS.md`
- `PROJECT_CONTEXT.md`
- `docs/00-context/TECHNICAL-STACK-RULES.md`
- `docs/00-context/DATABASE-SCHEMA.md`
- `docs/01-inception/use-cases/uc-01-login.md`
- `docs/02-construction/security-resources/UC-001-security.md`
- `docs/02-construction/implementation/UC-001/security-point-selection.md`
- `docs/02-construction/implementation/UC-001/schema-decision.md`
- frozen Figma snapshot `resource/figma-design-dataset/2026-08-14-002/nodes/137-7477`
- existing code under `finalsource/fe` and `finalsource/be`

External provenance: Figma dataset `2026-08-14-002`, file `7lyW3RmfX2jUM2VI6XdHK9`, frame `101. Login`, node `137:7477`, captured `2026-08-14T09:40:00+07:00`, resolver integrity `true`; Google Sheets not applicable.

Priority:

1. Approved TechnicalReport-derived UC behavior, HTTP status, business fields, safe messages, and the approved remember-login decision, mapped to global response envelopes.
2. Prompt E security requirements.
3. Project rules and an explicitly approved UC-001 schema decision when persistence changes are required.
4. Frozen Figma design.
5. Existing source conventions.

Generate source code only under `finalsource/`. Do not create or run tests or test cases. Do not change the immutable UC. Preserve unrelated functionality and do not add social login, registration, password reset, refresh-token, revocation, or other unapproved behavior. Immediately after first-pass generation, invoke `$audit-generation-metrics` before any repair.
