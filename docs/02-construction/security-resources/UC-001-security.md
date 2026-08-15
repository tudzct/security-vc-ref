---
artifact_type: security-coding-resource
uc_id: UC-001
security_point_selection_mode: all_catalog
security_point_selection_artifact: docs/02-construction/implementation/UC-001/security-point-selection.md
experiment_configuration_artifact: docs/05-experiments/configurations/UC-001-SOL-LOW-R1.json
experiment_configuration_checksum: sha256:6f124c090df484aafdf6dd15a7fa77ef1d160607b0118a464ffc9a695c84094b
---

# UC-001 Security Coding Resource

## Assets, actors, trust boundaries and data classification

- Actor: unauthenticated application user submitting email/password; authenticated user after success.
- Assets: password/hash, JWT secret and token, basic user identity, login-session persistence setting, database/configuration.
- Trust boundaries: browser to API, DTO/controller to authentication service, service to MySQL, runtime environment to application, browser storage to frontend state.
- Entry point: public `POST /api/auth/login`; output contains a bearer token and non-sensitive profile fields.
- Existing evidence locations: `finalsource/be/src/main.ts`, `config/`, `database/`, global filter/interceptor, `finalsource/compose.yaml`, frontend HTTP client/router, manifests and lockfiles.
- Data classification: password/hash and JWT secret are sensitive; access token is an authentication credential; email and user identity are personal data. Password/hash/secret/token must not be logged.

## Security Requirements

### Security Requirement: Server-side default deny
**Requirement ID:** `SR-UC-001-A01-01`  
**OWASP category:** `A01:2025`  
**SEC ID:** `SEC-A01-01`  
**Catalog ID:** `A01-AC-01`  
**Source mappings:** OWASP A01:2025; OWASP Authorization Cheat Sheet “Deny by Default”/“Validate Permissions on Every Request”; ASVS `v5.0.0-8.3.1`.  
**Security point:** `1`  
**Mapped TechnicalReport/use-case requirements:** public login endpoint and authenticated-session postcondition  
**Affected layer:** `BACKEND`

**1. Context & Threat:** Login is intentionally public, but introducing it must not weaken the default protection of unrelated routes or treat frontend visibility as authorization.

**2. Mandatory Prevention Rules (LLM Directives):**
- **MUST DO:** Explicitly mark/implement only login as public; preserve server-side authentication for protected endpoints and validate issued JWTs through backend guards when used.
- **MUST NOT DO:** Globally bypass authentication or rely on frontend route hiding as access control.

**3. Security Acceptance Criteria (For Evaluation):**
- [ ] `POST /api/auth/login` is inspectably public without disabling global/module protection.
- [ ] Protected-route authorization remains server-side and defaults to denial when identity is missing/invalid.

### Security Requirement: Function/role authorization
**Requirement ID:** `SR-UC-001-A01-02`  
**OWASP category:** `A01:2025`  
**SEC ID:** `SEC-A01-02`  
**Catalog ID:** `A01-AC-02`  
**Source mappings:** OWASP A01:2025; ASVS `v5.0.0-8.2.1`, `v5.0.0-8.3.1`; OWASP Authorization Cheat Sheet.  
**Security point:** `1`  
**Mapped TechnicalReport/use-case requirements:** public login endpoint  
**Affected layer:** `BACKEND`

**1. Context & Threat:** UC-001 defines no roles or restricted operation at login; the control is selected but non-triggering beyond preserving boundaries.

**2. Mandatory Prevention Rules (LLM Directives):**
- **MUST DO:** Keep login limited to credential verification/token issuance; preserve any existing role/capability checks outside this UC.
- **MUST NOT DO:** Accept a client-supplied role/capability or embed elevated authority not derived from trusted data.

**3. Security Acceptance Criteria (For Evaluation):**
- [ ] Login DTO contains no role/privilege field.
- [ ] Token claims contain only trusted, necessary identity/authorization data.

### Security Requirement: Object ownership or tenant isolation
**Requirement ID:** `SR-UC-001-A01-03`  
**OWASP category:** `A01:2025`  
**SEC ID:** `SEC-A01-03`  
**Catalog ID:** `A01-AC-03`  
**Source mappings:** OWASP A01:2025; ASVS `v5.0.0-8.2.2`, `v5.0.0-8.4.1`; CWE-639/862/863.  
**Security point:** `1`  
**Mapped TechnicalReport/use-case requirements:** find the account by submitted email  
**Affected layer:** `BACKEND / DATABASE`

**1. Context & Threat:** No user-owned record ID is selected by this UC; account lookup exists only to authenticate that account.

**2. Mandatory Prevention Rules (LLM Directives):**
- **MUST DO:** Query exactly one account by normalized email for credential verification; return only the authenticated account’s basic fields.
- **MUST NOT DO:** Accept a user ID/tenant ID as proof of identity or return another account’s data.

**3. Security Acceptance Criteria (For Evaluation):**
- [ ] Login cannot select an account by client-supplied owner/tenant identifier.
- [ ] Response fields originate only from the successfully authenticated record.

### Security Requirement: Protected-field and privilege integrity
**Requirement ID:** `SR-UC-001-A01-04`  
**OWASP category:** `A01:2025`  
**SEC ID:** `SEC-A01-04`  
**Catalog ID:** `A01-AC-04`  
**Source mappings:** OWASP A01:2025; ASVS `v5.0.0-8.1.2`, `v5.0.0-8.2.3`; CWE-915.  
**Security point:** `1`  
**Mapped TechnicalReport/use-case requirements:** request contains only email/password  
**Affected layer:** `BACKEND`

**1. Context & Threat:** Extra fields could attempt mass assignment or privilege injection.

**2. Mandatory Prevention Rules (LLM Directives):**
- **MUST DO:** Use an allowlisted validated DTO with only email and password; derive JWT subject/profile from the database.
- **MUST NOT DO:** Spread request data into entities or claims, or accept owner/role/status fields.

**3. Security Acceptance Criteria (For Evaluation):**
- [ ] Unknown request fields are rejected by the existing global ValidationPipe.
- [ ] JWT/profile values are explicitly selected from trusted account data.

### Security Requirement: Constrained outbound target
**Requirement ID:** `SR-UC-001-A01-05`  
**OWASP category:** `A01:2025`  
**SEC ID:** `SEC-A01-05`  
**Catalog ID:** `A01-AC-05`  
**Source mappings:** OWASP A01:2025; OWASP SSRF Prevention Cheat Sheet; CWE-918.  
**Security point:** `1`  
**Mapped TechnicalReport/use-case requirements:** no outbound URL behavior  
**Affected layer:** `BACKEND`

**1. Context & Threat:** UC-001 performs no server-side outbound request, so SSRF is non-triggering.

**2. Mandatory Prevention Rules (LLM Directives):**
- **MUST DO:** Implement login without outbound fetches or URL inputs.
- **MUST NOT DO:** Add remote profile/avatar/authentication calls or fetch a client-controlled URL.

**3. Security Acceptance Criteria (For Evaluation):**
- [ ] Login request schema contains no URL/host field.
- [ ] Login flow performs no server-side network request except configured database access.

### Security Requirement: Session/token authorization lifecycle
**Requirement ID:** `SR-UC-001-A01-06`  
**OWASP category:** `A01:2025`  
**SEC ID:** `SEC-A01-06`  
**Catalog ID:** `A01-AC-06`  
**Source mappings:** OWASP A01:2025; ASVS 5.0.0 V7/V9; CWE-613.  
**Security point:** `1`  
**Mapped TechnicalReport/use-case requirements:** establish/remember login session and issue JWT  
**Affected layer:** `MULTIPLE`

**1. Context & Threat:** Long-lived or weakly validated bearer tokens can extend unauthorized access; browser persistence increases theft exposure.

**2. Mandatory Prevention Rules (LLM Directives):**
- **MUST DO:** Sign JWT with the validated external secret, trusted subject and explicit short expiry; persist token only when “Save login information” is selected, otherwise keep it in session-scoped storage/state.
- **MUST NOT DO:** Issue non-expiring tokens, include password/hash, log tokens, or always write them to localStorage.

**3. Security Acceptance Criteria (For Evaluation):**
- [ ] JWT signing options include an explicit bounded expiration and minimal trusted claims.
- [ ] Frontend persistence behavior distinguishes remembered from non-remembered sessions and exposes no token in logs/URL.

### Security Requirement: Cross-site request-forgery protection
**Requirement ID:** `SR-UC-001-A01-07`  
**OWASP category:** `A01:2025`  
**SEC ID:** `SEC-A01-07`  
**Catalog ID:** `A01-AC-07`  
**Source mappings:** OWASP A01:2025; ASVS `v5.0.0-3.5.1`, `v5.0.0-3.5.2`; OWASP CSRF Prevention Cheat Sheet; CWE-352.  
**Security point:** `1`  
**Mapped TechnicalReport/use-case requirements:** POST login and bearer-token session  
**Affected layer:** `MULTIPLE`

**1. Context & Threat:** The selected bearer-token design does not automatically attach credentials to login requests; login CSRF risk remains bounded by explicit origins and no cookie session.

**2. Mandatory Prevention Rules (LLM Directives):**
- **MUST DO:** Use Authorization-header bearer tokens rather than ambient auth cookies and retain explicit trusted-origin CORS.
- **MUST NOT DO:** Add automatically attached credential cookies without an approved same-origin/anti-CSRF design or claim CORS alone protects every model.

**3. Security Acceptance Criteria (For Evaluation):**
- [ ] Authentication credential is not implemented as an ambient cookie in this UC.
- [ ] CORS remains explicit and credential/wildcard combinations are absent.

### Security Requirement: Fail-fast validated security configuration
**Requirement ID:** `SR-UC-001-A02-01`  
**OWASP category:** `A02:2025`  
**SEC ID:** `SEC-A02-01`  
**Catalog ID:** `A02-CF-01`  
**Source mappings:** OWASP A02:2025; NIST SSDF `PO.5`; OWASP Secrets Management Cheat Sheet.  
**Security point:** `1`  
**Mapped TechnicalReport/use-case requirements:** JWT/database/CORS configuration  
**Affected layer:** `CONFIGURATION`

**1. Context & Threat:** Missing or placeholder JWT/database/origin configuration could produce forgeable tokens or unsafe startup.

**2. Mandatory Prevention Rules (LLM Directives):**
- **MUST DO:** Reuse fail-fast environment validation and `getOrThrow`; keep strong external JWT secret and explicit origins.
- **MUST NOT DO:** Add fallback/default secrets, credentials, wildcard origins or silent missing-config behavior.

**3. Security Acceptance Criteria (For Evaluation):**
- [ ] Required JWT/database/origin values are validated before listening.
- [ ] No secret or credential is hard-coded in tracked source.

### Security Requirement: Production-safe errors and debug settings
**Requirement ID:** `SR-UC-001-A02-02`  
**OWASP category:** `A02:2025`  
**SEC ID:** `SEC-A02-02`  
**Catalog ID:** `A02-CF-02`  
**Source mappings:** OWASP A02:2025; CWE-209/CWE-489.  
**Security point:** `1`  
**Mapped TechnicalReport/use-case requirements:** safe 401 message  
**Affected layer:** `BACKEND`

**1. Context & Threat:** Login errors can enumerate accounts or leak stack/database/framework details.

**2. Mandatory Prevention Rules (LLM Directives):**
- **MUST DO:** Return the same `401` message `Incorrect email or password.` for missing account and wrong password through the centralized safe error envelope.
- **MUST NOT DO:** Reveal which credential failed, stack traces, queries, internal paths, hashes or tokens.

**3. Security Acceptance Criteria (For Evaluation):**
- [ ] Both invalid-credential branches have indistinguishable status/message.
- [ ] Global filter produces only `success`, `statusCode`, `message`, `timestamp`, `path` without internals.

### Security Requirement: Explicit cross-origin boundary configuration
**Requirement ID:** `SR-UC-001-A02-03`  
**OWASP category:** `A02:2025`  
**SEC ID:** `SEC-A02-03`  
**Catalog ID:** `A02-CF-03`  
**Source mappings:** OWASP A02:2025; ASVS 5.0.0 V3.5; OWASP REST Security Cheat Sheet; CWE-942.  
**Security point:** `1`  
**Mapped TechnicalReport/use-case requirements:** browser submits login to backend  
**Affected layer:** `CONFIGURATION`

**1. Context & Threat:** Permissive cross-origin access could expose the authentication endpoint to untrusted browser origins.

**2. Mandatory Prevention Rules (LLM Directives):**
- **MUST DO:** Reuse explicit configured origins/methods/headers; prefer same-origin `/api` in Docker.
- **MUST NOT DO:** Use wildcard origins, reflect arbitrary origins, or pair credentials with wildcard access.

**3. Security Acceptance Criteria (For Evaluation):**
- [ ] CORS origin values come from validated explicit configuration.
- [ ] Login requires no broader method/header/origin policy than existing configuration.

### Security Requirement: Minimal production surface
**Requirement ID:** `SR-UC-001-A02-04`  
**OWASP category:** `A02:2025`  
**SEC ID:** `SEC-A02-04`  
**Catalog ID:** `A02-CF-04`  
**Source mappings:** OWASP A02:2025; CWE-548.  
**Security point:** `1`  
**Mapped TechnicalReport/use-case requirements:** login endpoint only  
**Affected layer:** `MULTIPLE`

**1. Context & Threat:** Extra endpoints, sample accounts, directory listing or schema synchronization expand attack surface.

**2. Mandatory Prevention Rules (LLM Directives):**
- **MUST DO:** Add only UC-001 routes/components; preserve `synchronize: false` and existing development-only Swagger boundary.
- **MUST NOT DO:** Add default users/credentials, debug login routes, directory listing or destructive schema tooling.

**3. Security Acceptance Criteria (For Evaluation):**
- [ ] Source diff exposes only required login functionality.
- [ ] TypeORM synchronization remains disabled and no seeded/default credential is introduced.

### Security Requirement: No secrets in source or client bundle
**Requirement ID:** `SR-UC-001-A02-05`  
**OWASP category:** `A02:2025`  
**SEC ID:** `SEC-A02-05`  
**Catalog ID:** `A02-CF-05`  
**Source mappings:** OWASP A02:2025; OWASP Secrets Management Cheat Sheet; CWE-540/CWE-798.  
**Security point:** `1`  
**Mapped TechnicalReport/use-case requirements:** password and JWT usage  
**Affected layer:** `MULTIPLE`

**1. Context & Threat:** Embedded secrets or logged credentials/token would compromise every session.

**2. Mandatory Prevention Rules (LLM Directives):**
- **MUST DO:** Read JWT/database secrets only from server environment; select response fields explicitly; keep credential-bearing `.env` ignored.
- **MUST NOT DO:** Put secrets/passwords/hashes/tokens in source, browser environment, URL, logs or error payloads.

**3. Security Acceptance Criteria (For Evaluation):**
- [ ] Client bundle contains no server secret or credential.
- [ ] Response/logging paths exclude password hash, submitted password, JWT secret and token.

### Security Requirement: Secure browser directives and cookie attributes
**Requirement ID:** `SR-UC-001-A02-06`  
**OWASP category:** `A02:2025`  
**SEC ID:** `SEC-A02-06`  
**Catalog ID:** `A02-CF-06`  
**Source mappings:** OWASP A02:2025; ASVS 5.0.0 V3.3/V3.4; OWASP Secure Headers Project; CWE-614/CWE-1004.  
**Security point:** `1`  
**Mapped TechnicalReport/use-case requirements:** browser login UI/token handling  
**Affected layer:** `MULTIPLE`

**1. Context & Threat:** Missing browser headers increase content-sniffing/framing/referrer risks; UC-001 does not require cookies.

**2. Mandatory Prevention Rules (LLM Directives):**
- **MUST DO:** Preserve existing secure response headers and text-only rendering of errors; if a cookie is later approved, apply Secure/HttpOnly/SameSite and narrow scope.
- **MUST NOT DO:** Render API errors as raw HTML or introduce an insecure authentication cookie.

**3. Security Acceptance Criteria (For Evaluation):**
- [ ] Existing `nosniff`, frame denial and referrer policy remain active.
- [ ] Login errors are rendered as text and no auth cookie is introduced by UC-001.

### Security Requirement: Runtime/container/database exposure hardening
**Requirement ID:** `SR-UC-001-A02-07`  
**OWASP category:** `A02:2025`  
**SEC ID:** `SEC-A02-07`  
**Catalog ID:** `A02-CF-07`  
**Source mappings:** OWASP A02:2025; NIST SP 800-190; NIST SSDF `PO.5`.  
**Security point:** `1`  
**Mapped TechnicalReport/use-case requirements:** Docker/NestJS/MySQL runtime  
**Affected layer:** `CONFIGURATION`

**1. Context & Threat:** Unnecessary privileges/ports or exposed MySQL increase compromise impact.

**2. Mandatory Prevention Rules (LLM Directives):**
- **MUST DO:** Preserve unprivileged FE/BE runtime, internal-only MySQL, explicit ports/network and no new infrastructure exposure.
- **MUST NOT DO:** Expose MySQL, run application containers as root, embed credentials, or enable unsafe development database defaults.

**3. Security Acceptance Criteria (For Evaluation):**
- [ ] MySQL has no host-published port and runtime users/network boundaries remain unchanged or stricter.
- [ ] UC-001 needs no Compose/Dockerfile privilege or exposure expansion.

## Frozen security scoring baseline

| Category | Selected SEC/SR IDs | Total points |
|---|---|---:|
| A01 | `SR-UC-001-A01-01` … `SR-UC-001-A01-07` | 7 |
| A02 | `SR-UC-001-A02-01` … `SR-UC-001-A02-07` | 7 |
| Overall | All requirements above | 14 |

## Unselected catalog items and rationale

None. `all_catalog` freezes all 14 active A01/A02 SEC. Historical A03 items are outside the selectable scope for this run.

## Residual risk and decisions

- Bearer-token persistence is exposed to same-origin script compromise; UC-001 requires “remember” behavior but does not authorize an ambient-cookie/refresh-token design.
- Account schema/entity and migration are not yet approved. Source generation must stop at the schema gate before creating or changing them.
- No functional tests or test cases may be generated from this resource.
