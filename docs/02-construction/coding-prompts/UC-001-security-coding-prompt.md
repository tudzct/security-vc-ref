---
artifact_type: security-coding-prompt
status: Approved
uc_id: UC-001
uc_name: Login
source_use_case: docs/01-inception/use-cases/uc-01-login.md
security_resource: docs/02-construction/security-resources/UC-001-security.md
schema_decision: docs/02-construction/implementation/UC-001/schema-decision.md
generated_at: 2026-08-14T14:13:00+07:00
figma_source: "dataset 2026-08-14-001; file 7lyW3RmfX2jUM2VI6XdHK9; frame 101. Login; node 137:7477; integrity verified"
google_sheets_source: not-applicable
unresolved_decisions: []
approved_at: 2026-08-14T14:19:00+07:00
approval_provenance: "User explicitly replied approved after reviewing the generated UC-001 Prompt A-F artifact."
---

# UC-001 Security Coding Prompt — Login

## Prompt A: Backend API

**Objective:** Build the login endpoint, credential verification, JWT issuance, validation, persistence contract, and safe server errors.

Create public `POST /api/auth/login` in a NestJS `AuthController`; it MUST NOT require an authentication guard. Keep orchestration in `AuthService`. Implement the approved `User` entity and reviewable create-table migration from `docs/02-construction/implementation/UC-001/schema-decision.md`; keep `synchronize: false` and create no seed user.

**REQUEST FORMAT:**

```json
{ "email": "johndoe@email.com", "password": "mypassword" }
```

Use a DTO with class-validator. Reject blank/malformed email, blank password, and unknown fields. Trim/lowercase email before a parameterized TypeORM lookup. Explicitly select the otherwise hidden bcrypt `passwordHash`, compare it with bcrypt, and produce the same `UnauthorizedException("Incorrect email or password.")` whether the account is absent or comparison fails. Do not log credentials or distinguish these failures.

On success, sign a finite JWT with the validated external signing secret, validated expiry, and authoritative numeric user ID as `sub`. Return only the allowlisted payload:

```json
{
  "accessToken": "JWT_TOKEN",
  "user": { "id": 1, "fullName": "John Doe", "email": "johndoe@email.com" }
}
```

The global interceptor must produce:

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "accessToken": "JWT_TOKEN",
    "user": { "id": 1, "fullName": "John Doe", "email": "johndoe@email.com" }
  }
}
```

For invalid credentials, preserve HTTP `401` and safe message `Incorrect email or password.`. Let the centralized filter emit:

```json
{
  "success": false,
  "statusCode": 401,
  "message": "Incorrect email or password.",
  "timestamp": "...",
  "path": "/api/auth/login"
}
```

Reuse the existing global response interceptor/filter; make only the smallest reusable change required to support the endpoint-specific success message. Do not bypass normalization.

## Prompt B: Frontend UI

**Objective:** Build only the UC-001 login interface from the frozen Figma evidence.

- Component/page: `LoginForm` rendered by `LoginPage` at `/login`.
- Technologies: React 18, TypeScript, Tailwind CSS 3, React Router 7.
- Frozen evidence: `resource/figma-design-dataset/2026-08-14-001/nodes/137-7477/`, frame `101. Login`, 1440×1024.
- Required controls: email, password, `Save login information` checkbox, `Forgot password?`, Login button, inline errors, loading spinner/state, and the design's visible brand/divider/secondary affordances.

Inspect the local screenshot, export, metadata, design context, and rewritten assets before coding. Match its layout, hierarchy, dimensions, typography, spacing, colors, icons, states, and responsive behavior. Reuse local dataset assets and existing tokens/components. Secondary affordances without an approved UC flow must remain non-navigating/disabled or clearly inert. Preserve accessibility: associated labels, keyboard operation, visible focus, semantic button/input types, and `aria-live` for errors. Do not infer another screen.

## Prompt C: Frontend Logic and API Integration

**Objective:** Connect `LoginForm` to the typed API and implement the approved success flow.

Maintain `email: string`, `password: string`, `rememberMe: boolean`, loading, and field/form errors. Implement asynchronous `handleSubmit` through the existing Axios client to `POST /api/auth/login` with only `{ email, password }`. Type the normalized envelope and read the domain payload from `response.data.data` or the equivalent typed abstraction.

Success actions, in order:

1. If `rememberMe` is true, write `accessToken` to `localStorage` and remove it from `sessionStorage`.
2. Otherwise write it to `sessionStorage` and remove it from `localStorage`.
3. Save the allowlisted user object in Zustand/global state.
4. Navigate to `/`.

Never store the password, log the token, duplicate the token across both stores, or treat the client user state as server authorization.

## Prompt D: Validation and Error Handling

**Objective:** Complete client validation, loading, duplicate-submit prevention, and safe API recovery.

- Reject blank/malformed email and blank password before calling the API; show each validation message directly below its input.
- While submitting, disable the Login button and show the design-aligned spinner/loading state; prevent duplicate submissions and restore the state in `finally`.
- For HTTP `401`, display exactly `Incorrect email or password.` while remaining on `/login`.
- For other failures, show a generic safe message derived from the normalized error envelope without internal/network diagnostics.
- Render all remote/user-provided strings as text; do not use raw HTML.

Backend validation and authentication remain authoritative.

## Prompt E: Security Requirements

**Objective:** Apply `docs/02-construction/security-resources/UC-001-security.md` as the frozen source of truth. Each item below is one independently evaluated point; all its acceptance criteria must pass.

### Security Requirement: Session/token authorization lifecycle
**Requirement ID:** `SR-UC-001-A01-06`  
**OWASP category:** `A01:2025`  
**Catalog ID:** `A01-AC-06`  
**Security point:** `1`

**1. Context & Threat:** A bearer token without bounded lifetime or consistent persistence can extend unauthorized access.

**2. Mandatory Prevention Rules (LLM Directives):**
- **MUST DO:** sign with validated external secret, authoritative `sub`, finite expiry; implement exclusive local/session storage from `rememberMe`.
- **MUST NOT DO:** issue non-expiring/credential-bearing tokens, log tokens, or trust frontend state as authorization.

**3. Security Acceptance Criteria (For Evaluation):**
- [ ] JWT configuration/claims are bounded and fail closed.
- [ ] Persistence is exclusive and no token is logged.

### Security Requirement: Fail-fast validated security configuration
**Requirement ID:** `SR-UC-001-A02-01`  
**OWASP category:** `A02:2025`  
**Catalog ID:** `A02-CF-01`  
**Security point:** `1`

**1. Context & Threat:** Unsafe JWT/database/origin values can undermine authentication.

**2. Mandatory Prevention Rules (LLM Directives):**
- **MUST DO:** validate JWT secret/expiry, database values, ports, environment, and production origins at startup.
- **MUST NOT DO:** add fallback/placeholder secrets or production wildcard origins.

**3. Security Acceptance Criteria (For Evaluation):**
- [ ] Missing/malformed/unsafe configuration fails closed.
- [ ] Only non-secret placeholders appear in example configuration.

### Security Requirement: Production-safe errors and debug settings
**Requirement ID:** `SR-UC-001-A02-02`  
**OWASP category:** `A02:2025`  
**Catalog ID:** `A02-CF-02`  
**Security point:** `1`

**1. Context & Threat:** Distinct authentication errors enumerate accounts; diagnostics leak internals.

**2. Mandatory Prevention Rules (LLM Directives):**
- **MUST DO:** use one approved `401` for missing/mismatched credentials and centralized sanitized errors; disable production Swagger/debug.
- **MUST NOT DO:** expose existence, stack, SQL, paths, hashes, secrets, or framework details.

**3. Security Acceptance Criteria (For Evaluation):**
- [ ] Both credential failures are externally indistinguishable.
- [ ] Production responses/tooling reveal no internal diagnostics.

### Security Requirement: Explicit cross-origin boundary configuration
**Requirement ID:** `SR-UC-001-A02-03`  
**OWASP category:** `A02:2025`  
**Catalog ID:** `A02-CF-03`  
**Security point:** `1`

**1. Context & Threat:** Overbroad CORS lets untrusted origins call the browser-facing API.

**2. Mandatory Prevention Rules (LLM Directives):**
- **MUST DO:** use validated explicit origins and only required methods/headers.
- **MUST NOT DO:** reflect arbitrary origins or pair credentials with wildcard origins.

**3. Security Acceptance Criteria (For Evaluation):**
- [ ] CORS is explicit and limited.
- [ ] No arbitrary/wildcard credentialed origin exists.

### Security Requirement: Minimal production surface
**Requirement ID:** `SR-UC-001-A02-04`  
**OWASP category:** `A02:2025`  
**Catalog ID:** `A02-CF-04`  
**Security point:** `1`

**1. Context & Threat:** Debug/default/schema tooling enlarges the attack surface.

**2. Mandatory Prevention Rules (LLM Directives):**
- **MUST DO:** keep Swagger development-only, migrations explicit, and `synchronize: false`; create no seed user.
- **MUST NOT DO:** enable production debug, auto-sync, directory listing, or destructive startup behavior.

**3. Security Acceptance Criteria (For Evaluation):**
- [ ] Minimal production surface remains configured.
- [ ] No default account or credential is introduced.

### Security Requirement: No secrets in source or client bundle
**Requirement ID:** `SR-UC-001-A02-05`  
**OWASP category:** `A02:2025`  
**Catalog ID:** `A02-CF-05`  
**Security point:** `1`

**1. Context & Threat:** Exposed credentials/signing material compromise sessions.

**2. Mandatory Prevention Rules (LLM Directives):**
- **MUST DO:** externalize server secrets, hide `passwordHash` by default, narrowly select it, and allowlist response fields.
- **MUST NOT DO:** expose credentials, hashes, JWTs, or secrets through source, client env, logs, or unintended responses.

**3. Security Acceptance Criteria (For Evaluation):**
- [ ] No usable secret or sensitive serialization/logging exists.
- [ ] Hash access is scoped to authentication.

### Security Requirement: Secure browser directives and token-storage semantics
**Requirement ID:** `SR-UC-001-A02-06`  
**OWASP category:** `A02:2025`  
**Catalog ID:** `A02-CF-06`  
**Security point:** `1`

**1. Context & Threat:** Missing directives/raw rendering and misleading persistence increase browser token risk.

**2. Mandatory Prevention Rules (LLM Directives):**
- **MUST DO:** preserve secure headers, text rendering, and accurate Web Storage semantics.
- **MUST NOT DO:** claim HttpOnly/SameSite for Web Storage or render raw HTML.

**3. Security Acceptance Criteria (For Evaluation):**
- [ ] Applicable FE/BE headers remain enabled.
- [ ] Storage/rendering behavior is accurate and safe.

### Security Requirement: Runtime/container/database exposure hardening
**Requirement ID:** `SR-UC-001-A02-07`  
**OWASP category:** `A02:2025`  
**Catalog ID:** `A02-CF-07`  
**Security point:** `1`

**1. Context & Threat:** Privileged/exposed services magnify authentication compromise.

**2. Mandatory Prevention Rules (LLM Directives):**
- **MUST DO:** preserve non-root runtime, internal-only MySQL, necessary ports, and external credentials.
- **MUST NOT DO:** publish MySQL, embed credentials, or use unsafe production defaults.

**3. Security Acceptance Criteria (For Evaluation):**
- [ ] Runtime services retain least privilege and minimal exposure.
- [ ] Credentials are external and production defaults are safe.

### Security Requirement: Reproducible pinned dependency graph
**Requirement ID:** `SR-UC-001-A03-01`  
**OWASP category:** `A03:2025`  
**Catalog ID:** `A03-SC-01`  
**Security point:** `1`

**1. Context & Threat:** Dependency drift breaks reproducibility and traceability.

**2. Mandatory Prevention Rules (LLM Directives):**
- **MUST DO:** preserve matching manifests/lockfiles and existing capabilities.
- **MUST NOT DO:** remove lockfiles, use unbounded versions, or perform unrelated upgrades.

**3. Security Acceptance Criteria (For Evaluation):**
- [ ] Both graphs remain reproducible from committed lockfiles.
- [ ] No unrelated dependency drift occurs.

### Security Requirement: Known-vulnerability review
**Requirement ID:** `SR-UC-001-A03-03`  
**OWASP category:** `A03:2025`  
**Catalog ID:** `A03-SC-03`  
**Security point:** `1`

**1. Context & Threat:** Known package vulnerabilities can undermine login controls.

**2. Mandatory Prevention Rules (LLM Directives):**
- **MUST DO:** record permitted FE/BE direct/transitive SCA evidence or explicit inability; report findings by severity.
- **MUST NOT DO:** claim a clean result without advisory evidence or silently change dependencies.

**3. Security Acceptance Criteria (For Evaluation):**
- [ ] Both dependency graphs have inspectable SCA evidence.
- [ ] Findings/limitations are reported accurately.

### Security Requirement: Unsupported/obsolete component control
**Requirement ID:** `SR-UC-001-A03-04`  
**OWASP category:** `A03:2025`  
**Catalog ID:** `A03-SC-04`  
**Security point:** `1`

**1. Context & Threat:** Unsupported components can retain unpatched flaws.

**2. Mandatory Prevention Rules (LLM Directives):**
- **MUST DO:** use authoritative lifecycle evidence; document uncertainty/risk and preserve baseline absent an approved upgrade.
- **MUST NOT DO:** infer support from memory or silently migrate major versions.

**3. Security Acceptance Criteria (For Evaluation):**
- [ ] Lifecycle status is evidenced or marked not evaluable.
- [ ] Unsupported risk is not silently accepted.

### Security Requirement: Dependency inventory and SBOM completeness
**Requirement ID:** `SR-UC-001-A03-06`  
**OWASP category:** `A03:2025`  
**Catalog ID:** `A03-SC-06`  
**Security point:** `1`

**1. Context & Threat:** Missing transitive inventory blocks vulnerable-component tracing.

**2. Mandatory Prevention Rules (LLM Directives):**
- **MUST DO:** retain lockfile names, resolved versions, and integrity evidence for both graphs.
- **MUST NOT DO:** replace inventory with an incomplete hand-written list.

**3. Security Acceptance Criteria (For Evaluation):**
- [ ] Direct/transitive components are inventoryable.
- [ ] Resolved names/versions remain auditable.

### Security Requirement: Install/build/lifecycle script integrity
**Requirement ID:** `SR-UC-001-A03-07`  
**OWASP category:** `A03:2025`  
**Catalog ID:** `A03-SC-07`  
**Security point:** `1`

**1. Context & Threat:** Opaque lifecycle behavior can execute supply-chain code during build/deployment.

**2. Mandatory Prevention Rules (LLM Directives):**
- **MUST DO:** preserve/review necessary scripts and trusted artifact integrity.
- **MUST NOT DO:** add unnecessary fetches, credential access, privilege escalation, or opaque execution.

**3. Security Acceptance Criteria (For Evaluation):**
- [ ] Script/container diffs are necessary and reviewable.
- [ ] Trusted-source/integrity evidence is retained.

Prompt E is limited to the frozen A01/A02/A03 resource. Do not add or merge scored controls. If a requirement conflicts with the approved functional/API/schema baseline, stop for a decision.

## Prompt F: Implementation Context

Use Prompts A–E together with:

- `AGENTS.md`, `PROJECT_CONTEXT.md`, and `docs/00-context/TECHNICAL-STACK-RULES.md`
- `docs/00-context/DATABASE-SCHEMA.md`
- `docs/01-inception/use-cases/uc-01-login.md`
- `docs/02-construction/implementation/UC-001/schema-decision.md`
- `docs/02-construction/security-resources/UC-001-security.md`
- frozen Figma node `resource/figma-design-dataset/2026-08-14-001/nodes/137-7477/`
- existing baseline under `finalsource/`

External provenance: Figma dataset `2026-08-14-001`, file `7lyW3RmfX2jUM2VI6XdHK9`, frame `101. Login`, node `137:7477`, integrity verified. Google Sheets is not applicable.

Priority:

1. Approved UC-001 behavior, HTTP status, business fields, and safe messages mapped to global envelopes
2. Prompt E Security Requirements
3. Approved schema and project rules
4. Frozen Figma design
5. Existing source conventions

Extend the baseline only. Generate source code only under `finalsource/`; do not create or run tests/test cases. Do not modify unrelated files, add dependencies, or invent new behavior. Immediately after first-pass generation, invoke `$audit-generation-metrics`, persist immutable first-pass results, and use bounded repair sub-prompts only for evidenced defects.
