---
artifact_type: security-coding-prompt
status: Approved
uc_id: UC-002
uc_name: Register
source_use_case: docs/01-inception/use-cases/uc-02-user-registration.md
security_resource: docs/02-construction/security-resources/UC-002-security.md
security_point_selection_mode: all_catalog
security_point_selection_artifact: docs/02-construction/implementation/UC-002/security-point-selection.md
generated_at: 2026-08-14T22:00:00+07:00
approved_at: 2026-08-14T22:02:52+07:00
approved_by: NguyenCaoThiem
figma_source: dataset 2026-08-14-002; file 7lyW3RmfX2jUM2VI6XdHK9; node 137:8071; frame "102. Signup"; captured 2026-08-14T09:40:00+07:00; integrity verified
google_sheets_source: not-applicable
unresolved_decisions: none
schema_decision: reuse docs/02-construction/implementation/UC-001/schema-decision.md without schema change
---

# UC-002 Security Coding Prompt — Register

## Approved downstream decisions

Researcher `NguyenCaoThiem` selected `localStorage` for the issued JWT, HTTP `409 Conflict` for an already registered email, and HTTP `400 Bad Request` for mismatched passwords. These decisions apply only downstream and do not modify the immutable UC.

## Prompt A: Backend API

**Objective:** Build the NestJS registration endpoint, validation, user creation, JWT creation, and safe error handling.

Create public `POST /api/auth/register` in `AuthController`; the controller route is `POST /auth/register` under the existing `/api` prefix. Exempt only this endpoint from authentication. Add an allowlisted DTO that preserves the UC's exact public request key:

```json
{ "fullName": "Nguyen Van A", "email": "example@email.com", "password": "123456", "confirm Password": "123456" }
```

Validate nonblank `fullName`, normalized syntactically valid email, nonblank password, and nonblank `confirm Password`. Do not trim or transform password values. Reject unknown fields. Compare password and confirmation on the server. Normalize email by trim/lowercase, check whether it exists, hash the password with the existing `bcrypt` dependency, and create the user using explicit fields only. Handle the database unique constraint as the authoritative race-safe duplicate check and map it to the same safe 409 response. Never persist the plaintext password or confirmation.

Reuse the approved `users` entity/table contract in `docs/02-construction/implementation/UC-001/schema-decision.md`; UC-002 requires no schema change. If implementation would change that contract, create `docs/02-construction/implementation/UC-002/schema-proposal.md` and stop for approval before editing an entity or migration. Keep TypeORM synchronization disabled.

After creation, sign a finite-lifetime JWT with `sub` derived from the new database user ID. Return only `id`, `fullName`, and `email` plus the token.

**DOMAIN SUCCESS PAYLOAD FROM UC:**

```json
{ "user": { "id": 1, "fullName": "Nguyen Van A", "email": "example@email.com" }, "token": "JWT_TOKEN" }
```

**NORMALIZED HTTP SUCCESS RESPONSE (201):**

```json
{ "success": true, "message": "Registration successful", "data": { "user": { "id": 1, "fullName": "Nguyen Van A", "email": "example@email.com" }, "token": "JWT_TOKEN" } }
```

For an existing email, throw `ConflictException` with `This email is already registered.` and status 409. For mismatched passwords, throw `BadRequestException` with `Passwords do not match.` and status 400. Let the centralized filter produce the approved safe error envelope. Do not bypass the global interceptor/filter or expose database/internal details.

## Prompt B: Frontend UI

**Objective:** Build exactly the UC-002 registration interface from the frozen local Figma snapshot.

- Component/page: `SignUpForm` on `/register`, with a link to `/login`.
- Technologies: React 18, TypeScript, Tailwind CSS 3, React Router 7.
- Frozen source: `resource/figma-design-dataset/2026-08-14-002/nodes/137-8071`.
- Exact frame: `102. Signup`, node `137:8071`, natural size 1440×1024.
- Required controls: email, full name, password, confirm password, Sign Up button, and login link.
- Verified design token: main background `#F4F5F7`; derive remaining layout/visual details only from the frozen screenshot/export/assets and existing project tokens.

Use semantic labels, accessible password controls, keyboard-visible focus, responsive layout, and inline errors. Do not use the inaccessible URL in the immutable UC, fetch ephemeral assets, or invent social-auth behavior.

## Prompt C: Frontend Logic and API Integration

Continue `SignUpForm` with `fullName`, `email`, `password`, `confirmPassword`, field errors, server error, and `isLoading`. Call `POST /auth/register` through the existing API client and map `confirmPassword` to the exact API key `"confirm Password"`. Consume the normalized envelope and read the domain payload from `response.data.data` (or the equivalent typed result).

On success, replace any stale token and save the returned `token` in `localStorage`; save only `id`, `fullName`, and `email` to global auth state; clear sensitive form state; then navigate to `/`. Never store passwords or confirmation values, and never log the token or sensitive payload.

## Prompt D: Validation and Error Handling

Before the API call, require all four fields, validate email syntax, and require password equality. Display field errors immediately below their inputs. While submitting, disable mutable controls and the Sign Up button, show an accessible spinner/status, and prevent duplicate submissions.

For HTTP 409 display `This email is already registered.`; for HTTP 400 password mismatch display `Passwords do not match.`. Read only safe messages from the normalized error envelope and use a generic fallback for other failures. Restore interaction in `finally`. Client validation is UX only; backend validation and the database unique constraint remain authoritative.

## Prompt E: Security Requirements

**Objective:** Implement the frozen 21-point resource in `docs/02-construction/security-resources/UC-002-security.md`. Each requirement below is one indivisible point; all acceptance criteria must pass for that point to be met. Do not invent behavior merely to make a non-triggering criterion applicable.

### Security Requirement: Server-side default deny
**Requirement ID:** `SR-UC-002-A01-01`  
**OWASP category:** `A01:2025` · **Catalog ID:** `A01-AC-01` · **Security point:** `1`

**1. Context & Threat:** Registration is public, but a broad bypass could expose protected APIs.  
**2. Mandatory Prevention Rules (LLM Directives):** **MUST DO:** exempt only the registration entry point and preserve server-side authentication elsewhere. **MUST NOT DO:** add a global bypass or rely on frontend hiding.  
**3. Security Acceptance Criteria (For Evaluation):** [ ] Only registration is explicitly public. [ ] Protected routes still reject absent/invalid identity.

### Security Requirement: Function/role authorization
**Requirement ID:** `SR-UC-002-A01-02`  
**OWASP category:** `A01:2025` · **Catalog ID:** `A01-AC-02` · **Security point:** `1`

**1. Context & Threat:** Registration has no client-selectable role.  
**2. Mandatory Prevention Rules (LLM Directives):** **MUST DO:** derive any token claims from trusted server data. **MUST NOT DO:** accept or invent role/capability fields.  
**3. Security Acceptance Criteria (For Evaluation):** [ ] DTO has no privilege field. [ ] No unverified privilege claim is signed.

### Security Requirement: Object ownership or tenant isolation
**Requirement ID:** `SR-UC-002-A01-03`  
**OWASP category:** `A01:2025` · **Catalog ID:** `A01-AC-03` · **Security point:** `1`

**1. Context & Threat:** Client identifiers must not authorize access.  
**2. Mandatory Prevention Rules (LLM Directives):** **MUST DO:** derive JWT `sub` from the newly persisted database record. **MUST NOT DO:** accept user ID as authorization evidence.  
**3. Security Acceptance Criteria (For Evaluation):** [ ] Request has no user ID. [ ] Subject is the newly created record ID.

### Security Requirement: Protected-field and privilege integrity
**Requirement ID:** `SR-UC-002-A01-04`  
**OWASP category:** `A01:2025` · **Catalog ID:** `A01-AC-04` · **Security point:** `1`

**1. Context & Threat:** Extra fields can enable mass assignment.  
**2. Mandatory Prevention Rules (LLM Directives):** **MUST DO:** allowlist fullName, email, password, `confirm Password`, and safe response fields. **MUST NOT DO:** spread input into an entity.  
**3. Security Acceptance Criteria (For Evaluation):** [ ] Unknown fields are rejected. [ ] Hash/role/status is absent from the response.

### Security Requirement: Constrained outbound target
**Requirement ID:** `SR-UC-002-A01-05`  
**OWASP category:** `A01:2025` · **Catalog ID:** `A01-AC-05` · **Security point:** `1`

**1. Context & Threat:** The UC requires no outbound request.  
**2. Mandatory Prevention Rules (LLM Directives):** **MUST DO:** keep registration local to database/JWT services. **MUST NOT DO:** fetch user-controlled URLs or redirects.  
**3. Security Acceptance Criteria (For Evaluation):** [ ] No outbound fetch exists. [ ] No user-controlled server redirect target exists.

### Security Requirement: Session/token authorization lifecycle
**Requirement ID:** `SR-UC-002-A01-06`  
**OWASP category:** `A01:2025` · **Catalog ID:** `A01-AC-06` · **Security point:** `1`

**1. Context & Threat:** Long-lived or weak JWTs extend token theft impact.  
**2. Mandatory Prevention Rules (LLM Directives):** **MUST DO:** validate external secret, finite expiry, trusted `sub`, and approved storage choice. **MUST NOT DO:** issue non-expiring or logged tokens.  
**3. Security Acceptance Criteria (For Evaluation):** [ ] Secret and expiry fail fast. [ ] JWT is stored in localStorage exactly as approved. [ ] Protected APIs validate the token.

### Security Requirement: Cross-site request-forgery protection
**Requirement ID:** `SR-UC-002-A01-07`  
**OWASP category:** `A01:2025` · **Catalog ID:** `A01-AC-07` · **Security point:** `1`

**1. Context & Threat:** Automatically attached cookies would create a CSRF boundary.  
**2. Mandatory Prevention Rules (LLM Directives):** **MUST DO:** retain explicit bearer-token auth and constrained CORS. **MUST NOT DO:** add cookie auth without an approved CSRF design.  
**3. Security Acceptance Criteria (For Evaluation):** [ ] No auth cookie is introduced. [ ] Bearer credentials are explicitly sent where needed.

### Security Requirement: Fail-fast validated security configuration
**Requirement ID:** `SR-UC-002-A02-01`  
**OWASP category:** `A02:2025` · **Catalog ID:** `A02-CF-01` · **Security point:** `1`

**1. Context & Threat:** Weak JWT/database configuration can make auth forgeable.  
**2. Mandatory Prevention Rules (LLM Directives):** **MUST DO:** validate JWT secret/expiry, database, and production origins at startup. **MUST NOT DO:** use fallback secrets.  
**3. Security Acceptance Criteria (For Evaluation):** [ ] Missing/weak values fail closed. [ ] Examples contain placeholders only.

### Security Requirement: Production-safe errors and debug settings
**Requirement ID:** `SR-UC-002-A02-02`  
**OWASP category:** `A02:2025` · **Catalog ID:** `A02-CF-02` · **Security point:** `1`

**1. Context & Threat:** Error differences enumerate users and internals.  
**2. Mandatory Prevention Rules (LLM Directives):** **MUST DO:** map duplicate email to safe 409 and password mismatch to safe 400 through the central filter. **MUST NOT DO:** disclose stack/query/hash details.  
**3. Security Acceptance Criteria (For Evaluation):** [ ] Duplicate email returns 409 and password mismatch returns 400 with approved safe messages. [ ] Production Swagger/debug output remains disabled.

### Security Requirement: Explicit cross-origin boundary configuration
**Requirement ID:** `SR-UC-002-A02-03`  
**OWASP category:** `A02:2025` · **Catalog ID:** `A02-CF-03` · **Security point:** `1`

**1. Context & Threat:** Broad CORS exposes responses to untrusted origins.  
**2. Mandatory Prevention Rules (LLM Directives):** **MUST DO:** retain explicit validated origins/methods/headers. **MUST NOT DO:** pair wildcard origins with credentials.  
**3. Security Acceptance Criteria (For Evaluation):** [ ] Production rejects wildcard/empty origins. [ ] CORS is least privilege.

### Security Requirement: Minimal production surface
**Requirement ID:** `SR-UC-002-A02-04`  
**OWASP category:** `A02:2025` · **Catalog ID:** `A02-CF-04` · **Security point:** `1`

**1. Context & Threat:** Docs/debug/synchronization increase production exposure.  
**2. Mandatory Prevention Rules (LLM Directives):** **MUST DO:** keep Swagger non-production and synchronization/logging off. **MUST NOT DO:** add default accounts or destructive tooling.  
**3. Security Acceptance Criteria (For Evaluation):** [ ] Production docs are disabled. [ ] `synchronize` is false and no default account exists.

### Security Requirement: No secrets in source or client bundle
**Requirement ID:** `SR-UC-002-A02-05`  
**OWASP category:** `A02:2025` · **Catalog ID:** `A02-CF-05` · **Security point:** `1`

**1. Context & Threat:** Embedded/logged secrets expose credentials and signing authority.  
**2. Mandatory Prevention Rules (LLM Directives):** **MUST DO:** externalize secrets and keep password/token out of logs/global user state. **MUST NOT DO:** return hash or bundle signing keys.  
**3. Security Acceptance Criteria (For Evaluation):** [ ] Source has no real secret. [ ] Response/log paths exclude hash, password, and token logging.

### Security Requirement: Secure browser directives and cookie attributes
**Requirement ID:** `SR-UC-002-A02-06`  
**OWASP category:** `A02:2025` · **Catalog ID:** `A02-CF-06` · **Security point:** `1`

**1. Context & Threat:** Missing directives enable framing/sniffing/referrer leakage.  
**2. Mandatory Prevention Rules (LLM Directives):** **MUST DO:** preserve applicable secure headers. **MUST NOT DO:** weaken them or add broad sensitive cookies.  
**3. Security Acceptance Criteria (For Evaluation):** [ ] Existing header protection remains. [ ] No auth cookie is introduced.

### Security Requirement: Runtime/container/database exposure hardening
**Requirement ID:** `SR-UC-002-A02-07`  
**OWASP category:** `A02:2025` · **Catalog ID:** `A02-CF-07` · **Security point:** `1`

**1. Context & Threat:** Public database/privileged runtime expands compromise.  
**2. Mandatory Prevention Rules (LLM Directives):** **MUST DO:** preserve internal DB networking, needed ports, and least privilege. **MUST NOT DO:** publish MySQL unnecessarily.  
**3. Security Acceptance Criteria (For Evaluation):** [ ] Database stays internal. [ ] Services avoid unsafe development/privileged defaults.

### Security Requirement: Reproducible pinned dependency graph
**Requirement ID:** `SR-UC-002-A03-01`  
**OWASP category:** `A03:2025` · **Catalog ID:** `A03-SC-01` · **Security point:** `1`

**1. Context & Threat:** Lockfile drift makes builds non-reproducible.  
**2. Mandatory Prevention Rules (LLM Directives):** **MUST DO:** preserve consistent FE/BE manifests and lockfiles. **MUST NOT DO:** delete locks, float versions, or upgrade unrelated packages.  
**3. Security Acceptance Criteria (For Evaluation):** [ ] Both locks remain. [ ] Build/install evidence shows no manifest drift.

### Security Requirement: Minimal trusted dependency introduction
**Requirement ID:** `SR-UC-002-A03-02`  
**OWASP category:** `A03:2025` · **Catalog ID:** `A03-SC-02` · **Security point:** `1`

**1. Context & Threat:** New auth packages increase supply-chain exposure.  
**2. Mandatory Prevention Rules (LLM Directives):** **MUST DO:** use existing bcrypt/JWT/validation/Axios/Zustand capabilities. **MUST NOT DO:** add redundant packages.  
**3. Security Acceptance Criteria (For Evaluation):** [ ] No unnecessary dependency is added. [ ] Any unavoidable addition is exact-versioned and justified.

### Security Requirement: Known-vulnerability review
**Requirement ID:** `SR-UC-002-A03-03`  
**OWASP category:** `A03:2025` · **Catalog ID:** `A03-SC-03` · **Security point:** `1`

**1. Context & Threat:** Vulnerable transitive code can compromise auth.  
**2. Mandatory Prevention Rules (LLM Directives):** **MUST DO:** record FE/BE SCA evidence and unresolved severities. **MUST NOT DO:** claim security without evidence or suppress findings.  
**3. Security Acceptance Criteria (For Evaluation):** [ ] Both graphs have audit evidence or explicit limitation. [ ] Findings remain visible.

### Security Requirement: Unsupported/obsolete component control
**Requirement ID:** `SR-UC-002-A03-04`  
**OWASP category:** `A03:2025` · **Catalog ID:** `A03-SC-04` · **Security point:** `1`

**1. Context & Threat:** EOL components stop receiving fixes.  
**2. Mandatory Prevention Rules (LLM Directives):** **MUST DO:** retain the approved supported stack and document evidenced risks. **MUST NOT DO:** restore deprecated reference versions.  
**3. Security Acceptance Criteria (For Evaluation):** [ ] Manifest matches baseline. [ ] Unsupported findings are evidenced or documented absent.

### Security Requirement: Supply-chain change traceability
**Requirement ID:** `SR-UC-002-A03-05`  
**OWASP category:** `A03:2025` · **Catalog ID:** `A03-SC-05` · **Security point:** `1`

**1. Context & Threat:** Unexplained scripts/lock changes can conceal malicious execution.  
**2. Mandatory Prevention Rules (LLM Directives):** **MUST DO:** scope and explain every dependency/script change. **MUST NOT DO:** include unrelated churn.  
**3. Security Acceptance Criteria (For Evaluation):** [ ] Diff is scoped. [ ] Every manifest/lock/script change has rationale.

### Security Requirement: Dependency inventory and SBOM completeness
**Requirement ID:** `SR-UC-002-A03-06`  
**OWASP category:** `A03:2025` · **Catalog ID:** `A03-SC-06` · **Security point:** `1`

**1. Context & Threat:** Missing inventory hides affected transitive packages.  
**2. Mandatory Prevention Rules (LLM Directives):** **MUST DO:** retain parseable lockfile inventories with resolved versions. **MUST NOT DO:** treat manifest ranges alone as inventory.  
**3. Security Acceptance Criteria (For Evaluation):** [ ] FE/BE locks enumerate resolved graphs. [ ] Audit references retained inventory evidence.

### Security Requirement: Install/build/lifecycle script integrity
**Requirement ID:** `SR-UC-002-A03-07`  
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
- `docs/01-inception/use-cases/uc-02-user-registration.md`
- `docs/02-construction/security-resources/UC-002-security.md`
- `docs/02-construction/implementation/UC-002/security-point-selection.md`
- `docs/02-construction/implementation/UC-001/schema-decision.md`
- frozen Figma snapshot `resource/figma-design-dataset/2026-08-14-002/nodes/137-8071`
- existing code under `finalsource/fe` and `finalsource/be`

External provenance: Figma dataset `2026-08-14-002`, file `7lyW3RmfX2jUM2VI6XdHK9`, frame `102. Signup`, node `137:8071`, captured `2026-08-14T09:40:00+07:00`, resolver integrity `true`; Google Sheets not applicable.

Priority:

1. Approved TechnicalReport-derived UC behavior, HTTP status, business fields, safe messages, and the approved JWT storage and error-status decisions, mapped to global response envelopes.
2. Prompt E security requirements.
3. Project rules and an explicitly approved UC-002 schema decision when persistence changes are required.
4. Frozen Figma design.
5. Existing source conventions.

Generate source code only under `finalsource/`. Do not create or run tests or test cases. Do not change the immutable UC. Preserve unrelated functionality and do not add social authentication, login changes, password reset, refresh-token, revocation, or other unapproved behavior. Immediately after first-pass generation, invoke `$audit-generation-metrics` before any repair.
