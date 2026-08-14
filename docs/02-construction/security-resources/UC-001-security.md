---
artifact_type: security-coding-resource
status: Frozen-Draft
uc_id: UC-001
source_use_case: docs/01-inception/use-cases/uc-01-login.md
schema_decision: docs/02-construction/implementation/UC-001/schema-decision.md
generated_at: 2026-08-14T14:13:00+07:00
figma_dataset: resource/figma-design-dataset/2026-08-14-001
figma_node: "137:7477"
---

# UC-001 Security Coding Resource — Login

## Assets, actors, trust boundaries and data classification

The public browser login form sends email and password across the browser/API boundary. The NestJS API reads credential data from MySQL, compares an adaptive password hash, and issues a bearer JWT containing the authoritative user ID. Passwords, hashes, JWTs, database credentials, and JWT signing secrets are sensitive. Basic user identity fields are allowlisted response data. The browser storage choice changes token persistence: `rememberMe=true` uses local storage; otherwise session storage. No client state is authoritative for backend authorization.

## Security Requirements

### Security Requirement: Session/token authorization lifecycle
**Requirement ID:** `SR-UC-001-A01-06`
**OWASP category:** `A01:2025`
**Catalog ID:** `A01-AC-06`
**SEC ID:** `SEC-A01-06`
**Source mappings:**
- OWASP A01:2025; ASVS 5.0.0 V7 and V9; CWE-613
- https://owasp.org/Top10/2025/A01_2025-Broken_Access_Control/
**Security point:** `1`
**Mapped TechnicalReport/use-case requirements:** UC-001 main flow 6-7 and remember-login alternative
**Affected layer:** `MULTIPLE`
**1. Context & Threat:**
- A bearer token without bounded lifetime or consistent persistence can extend unauthorized access after credential compromise.
**2. Mandatory Prevention Rules (LLM Directives):**
- **MUST DO:**
  - Sign JWTs with a validated external secret, authoritative user ID in `sub`, and a finite validated expiry.
  - Store the token exclusively in local storage when remembered, otherwise session storage; clear the other location.
- **MUST NOT DO:**
  - Do not issue non-expiring tokens, embed credentials, log tokens, or treat frontend state as authorization.
**3. Security Acceptance Criteria (For Evaluation):**
- [ ] JWT configuration fails closed without a strong external secret/finite expiry and issued claims contain only necessary identity data.
- [ ] Frontend persistence follows the exclusive remember/session rule and no token is logged.

### Security Requirement: Fail-fast validated security configuration
**Requirement ID:** `SR-UC-001-A02-01`
**OWASP category:** `A02:2025`
**Catalog ID:** `A02-CF-01`
**SEC ID:** `SEC-A02-01`
**Source mappings:**
- OWASP A02:2025; NIST SSDF PO.5; OWASP Secrets Management Cheat Sheet
- https://owasp.org/Top10/2025/A02_2025-Security_Misconfiguration/
**Security point:** `1`
**Mapped TechnicalReport/use-case requirements:** UC-001 JWT login processing
**Affected layer:** `CONFIGURATION`
**1. Context & Threat:**
- Missing or weak JWT/database/origin configuration can make authentication fail open or expose secrets.
**2. Mandatory Prevention Rules (LLM Directives):**
- **MUST DO:**
  - Validate JWT secret, finite expiry, database settings, ports, environment, and production trusted origins at startup.
  - Reject missing, placeholder, wildcard, malformed, or unsafe production values.
- **MUST NOT DO:**
  - Do not provide a fallback JWT secret or production wildcard origin.
**3. Security Acceptance Criteria (For Evaluation):**
- [ ] Startup validation covers all login security configuration and fails closed.
- [ ] Source and example environment files contain placeholders only, never usable secrets.

### Security Requirement: Production-safe errors and debug settings
**Requirement ID:** `SR-UC-001-A02-02`
**OWASP category:** `A02:2025`
**Catalog ID:** `A02-CF-02`
**SEC ID:** `SEC-A02-02`
**Source mappings:**
- OWASP A02:2025; CWE-209; CWE-489
- https://owasp.org/Top10/2025/A02_2025-Security_Misconfiguration/
**Security point:** `1`
**Mapped TechnicalReport/use-case requirements:** UC-001 incorrect-credential exception flow
**Affected layer:** `BACKEND`
**1. Context & Threat:**
- Distinct lookup/password errors enable account enumeration; internal errors can leak implementation details.
**2. Mandatory Prevention Rules (LLM Directives):**
- **MUST DO:**
  - Return the same `401` message `Incorrect email or password.` for missing users and mismatched passwords through the centralized safe error envelope.
  - Keep Swagger/debug tooling disabled in production and sanitize unexpected errors.
- **MUST NOT DO:**
  - Do not expose stack traces, SQL, internal paths, hashes, secrets, or whether an email exists.
**3. Security Acceptance Criteria (For Evaluation):**
- [ ] Both credential failures are externally indistinguishable and use the approved normalized error.
- [ ] Production responses/tooling expose no internal diagnostic details.

### Security Requirement: Explicit cross-origin boundary configuration
**Requirement ID:** `SR-UC-001-A02-03`
**OWASP category:** `A02:2025`
**Catalog ID:** `A02-CF-03`
**SEC ID:** `SEC-A02-03`
**Source mappings:**
- OWASP A02:2025; ASVS 5.0.0 V3.5; CWE-942
- https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html
**Security point:** `1`
**Mapped TechnicalReport/use-case requirements:** Browser-to-API login request
**Affected layer:** `CONFIGURATION`
**1. Context & Threat:**
- Overbroad CORS allows untrusted sites to interact with the login API from a victim browser.
**2. Mandatory Prevention Rules (LLM Directives):**
- **MUST DO:**
  - Use validated explicit origins and only required methods/headers.
  - Reject wildcard production configuration, especially with credentials.
- **MUST NOT DO:**
  - Do not dynamically reflect arbitrary origins.
**3. Security Acceptance Criteria (For Evaluation):**
- [ ] CORS configuration is explicit, validated, and limited to required browser/API behavior.
- [ ] No credentialed wildcard or arbitrary-origin reflection exists.

### Security Requirement: Minimal production surface
**Requirement ID:** `SR-UC-001-A02-04`
**OWASP category:** `A02:2025`
**Catalog ID:** `A02-CF-04`
**SEC ID:** `SEC-A02-04`
**Source mappings:**
- OWASP A02:2025; CWE-548
- https://owasp.org/Top10/2025/A02_2025-Security_Misconfiguration/
**Security point:** `1`
**Mapped TechnicalReport/use-case requirements:** UC-001 deployment context
**Affected layer:** `MULTIPLE`
**1. Context & Threat:**
- Debug endpoints, default accounts, or schema synchronization enlarge the authentication attack surface.
**2. Mandatory Prevention Rules (LLM Directives):**
- **MUST DO:**
  - Keep Swagger development-only, `synchronize: false`, and schema changes migration-driven.
  - Create no sample/default user or credential.
- **MUST NOT DO:**
  - Do not enable production debug tooling, directory listing, auto-sync, or destructive startup behavior.
**3. Security Acceptance Criteria (For Evaluation):**
- [ ] Production tooling and schema settings preserve the minimal baseline surface.
- [ ] Migration contains no seeded/default account or credential.

### Security Requirement: No secrets in source or client bundle
**Requirement ID:** `SR-UC-001-A02-05`
**OWASP category:** `A02:2025`
**Catalog ID:** `A02-CF-05`
**SEC ID:** `SEC-A02-05`
**Source mappings:**
- OWASP A02:2025; OWASP Secrets Management Cheat Sheet; CWE-540; CWE-798
- https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html
**Security point:** `1`
**Mapped TechnicalReport/use-case requirements:** Credential processing and JWT issuance
**Affected layer:** `MULTIPLE`
**1. Context & Threat:**
- Embedded secrets or exposed credential material compromise every authenticated session.
**2. Mandatory Prevention Rules (LLM Directives):**
- **MUST DO:**
  - Load JWT/database secrets only from validated server environment variables and allowlist user response fields.
  - Keep `passwordHash` excluded from default ORM selection and explicitly select it only for comparison.
- **MUST NOT DO:**
  - Do not place secrets, passwords, hashes, or JWTs in source, client env, responses beyond the required token field, or logs.
**3. Security Acceptance Criteria (For Evaluation):**
- [ ] Repository/client bundle contains no usable secret and sensitive fields are not serialized/logged.
- [ ] Credential hash access is narrowly scoped to authentication.

### Security Requirement: Secure browser directives and token-storage semantics
**Requirement ID:** `SR-UC-001-A02-06`
**OWASP category:** `A02:2025`
**Catalog ID:** `A02-CF-06`
**SEC ID:** `SEC-A02-06`
**Source mappings:**
- OWASP A02:2025; ASVS 5.0.0 V3.3/V3.4; OWASP Secure Headers Project
- https://owasp.org/www-project-secure-headers/
**Security point:** `1`
**Mapped TechnicalReport/use-case requirements:** Login browser UI and remember-login option
**Affected layer:** `MULTIPLE`
**1. Context & Threat:**
- Missing browser directives or misleading token persistence can increase exposure to framing/content interpretation attacks and persistent token theft.
**2. Mandatory Prevention Rules (LLM Directives):**
- **MUST DO:**
  - Preserve secure response headers and render all error/user content as text.
  - Implement the UC-required Web Storage behavior accurately and document that it is bearer-token persistence, not an HttpOnly cookie.
- **MUST NOT DO:**
  - Do not claim HttpOnly/SameSite protection for Web Storage or inject raw HTML.
**3. Security Acceptance Criteria (For Evaluation):**
- [ ] Applicable security headers remain enabled in deployed FE/BE configuration.
- [ ] Token storage and rendering behavior are implemented without false cookie-security claims or raw HTML.

### Security Requirement: Runtime/container/database exposure hardening
**Requirement ID:** `SR-UC-001-A02-07`
**OWASP category:** `A02:2025`
**Catalog ID:** `A02-CF-07`
**SEC ID:** `SEC-A02-07`
**Source mappings:**
- OWASP A02:2025; NIST SP 800-190; NIST SSDF PO.5
- https://csrc.nist.gov/pubs/sp/800/190/final
**Security point:** `1`
**Mapped TechnicalReport/use-case requirements:** UC-001 deployment context
**Affected layer:** `CONFIGURATION`
**1. Context & Threat:**
- Exposed MySQL or privileged containers increase the impact of an authentication compromise.
**2. Mandatory Prevention Rules (LLM Directives):**
- **MUST DO:**
  - Preserve non-root runtime users, internal-only MySQL, necessary public ports only, and external credentials.
  - Keep production development defaults disabled.
- **MUST NOT DO:**
  - Do not publish MySQL, run ordinary services as root, or embed database credentials.
**3. Security Acceptance Criteria (For Evaluation):**
- [ ] Compose/Docker configuration exposes only required services and retains least privilege.
- [ ] Database credentials remain external and development-only settings are absent in production.

### Security Requirement: Reproducible pinned dependency graph
**Requirement ID:** `SR-UC-001-A03-01`
**OWASP category:** `A03:2025`
**Catalog ID:** `A03-SC-01`
**SEC ID:** `SEC-A03-01`
**Source mappings:**
- OWASP A03:2025; NIST SSDF PS.3; OWASP Dependency Graph SBOM guidance
- https://owasp.org/Top10/2025/A03_2025-Software_Supply_Chain_Failures/
**Security point:** `1`
**Mapped TechnicalReport/use-case requirements:** Existing FE/BE stack
**Affected layer:** `DEPENDENCY`
**1. Context & Threat:**
- Unpinned or mismatched dependency graphs make builds irreproducible and allow silent supply-chain drift.
**2. Mandatory Prevention Rules (LLM Directives):**
- **MUST DO:**
  - Preserve manifests and committed lockfiles; use the existing JWT, bcrypt, Axios, Zustand, React, and Nest capabilities.
  - Record lockfile/manifest integrity evidence after generation.
- **MUST NOT DO:**
  - Do not remove lockfiles, use unbounded versions, or perform unrelated upgrades.
**3. Security Acceptance Criteria (For Evaluation):**
- [ ] FE/BE manifests agree with retained lockfiles and production build resolves from them.
- [ ] No unrelated dependency drift is present.

### Security Requirement: Known-vulnerability review
**Requirement ID:** `SR-UC-001-A03-03`
**OWASP category:** `A03:2025`
**Catalog ID:** `A03-SC-03`
**SEC ID:** `SEC-A03-03`
**Source mappings:**
- OWASP A03:2025; NIST SSDF RV.1/RV.2; OWASP Vulnerable Dependency Management Cheat Sheet
- https://cheatsheetseries.owasp.org/cheatsheets/Vulnerable_Dependency_Management_Cheat_Sheet.html
**Security point:** `1`
**Mapped TechnicalReport/use-case requirements:** Existing FE/BE dependencies
**Affected layer:** `DEPENDENCY`
**1. Context & Threat:**
- Known vulnerabilities in direct or transitive packages can undermine login security even when feature code is correct.
**2. Mandatory Prevention Rules (LLM Directives):**
- **MUST DO:**
  - Run permitted ecosystem SCA for both lockfiles and record authoritative output or an explicit evidence limitation.
  - Report unresolved findings by severity without silently modifying dependencies.
- **MUST NOT DO:**
  - Do not claim clean SCA without inspectable advisory evidence.
**3. Security Acceptance Criteria (For Evaluation):**
- [ ] FE and BE direct/transitive SCA evidence is recorded.
- [ ] Findings or inability to evaluate are stated accurately.

### Security Requirement: Unsupported/obsolete component control
**Requirement ID:** `SR-UC-001-A03-04`
**OWASP category:** `A03:2025`
**Catalog ID:** `A03-SC-04`
**SEC ID:** `SEC-A03-04`
**Source mappings:**
- OWASP A03:2025; NIST SSDF RV.2; CWE-477; CWE-1104; CWE-1329
- https://owasp.org/Top10/2025/A03_2025-Software_Supply_Chain_Failures/
**Security point:** `1`
**Mapped TechnicalReport/use-case requirements:** Existing FE/BE stack
**Affected layer:** `DEPENDENCY`
**1. Context & Threat:**
- Unsupported components may retain unpatched vulnerabilities in the authentication path.
**2. Mandatory Prevention Rules (LLM Directives):**
- **MUST DO:**
  - Review current support status using authoritative evidence and document uncertainty or residual risk.
  - Keep the approved baseline versions unless an explicit upgrade decision exists.
- **MUST NOT DO:**
  - Do not assert support status from memory or silently upgrade major versions.
**3. Security Acceptance Criteria (For Evaluation):**
- [ ] Applicable components have authoritative lifecycle evidence or are marked not evaluable.
- [ ] No knowingly unsupported component is accepted without a documented decision.

### Security Requirement: Dependency inventory and SBOM completeness
**Requirement ID:** `SR-UC-001-A03-06`
**OWASP category:** `A03:2025`
**Catalog ID:** `A03-SC-06`
**SEC ID:** `SEC-A03-06`
**Source mappings:**
- OWASP A03:2025; NIST SSDF PS.3; OWASP Dependency Graph SBOM Cheat Sheet
- https://cheatsheetseries.owasp.org/cheatsheets/Dependency_Graph_SBOM_Cheat_Sheet.html
**Security point:** `1`
**Mapped TechnicalReport/use-case requirements:** Existing FE/BE dependency graph
**Affected layer:** `DEPENDENCY`
**1. Context & Threat:**
- Missing transitive inventory prevents vulnerable components from being traced.
**2. Mandatory Prevention Rules (LLM Directives):**
- **MUST DO:**
  - Retain lockfiles that identify direct/transitive package names, resolved versions, and integrity data.
  - Record the lockfiles as audit evidence.
- **MUST NOT DO:**
  - Do not delete or replace inventory evidence with an incomplete hand-written list.
**3. Security Acceptance Criteria (For Evaluation):**
- [ ] Both dependency graphs are inventoryable from committed lockfiles or equivalent SBOM evidence.
- [ ] Resolved names/versions are retained for audit.

### Security Requirement: Install/build/lifecycle script integrity
**Requirement ID:** `SR-UC-001-A03-07`
**OWASP category:** `A03:2025`
**Catalog ID:** `A03-SC-07`
**SEC ID:** `SEC-A03-07`
**Source mappings:**
- OWASP A03:2025; NIST SSDF PO.3/PS.2/PS.3; SLSA
- https://slsa.dev/spec/
**Security point:** `1`
**Mapped TechnicalReport/use-case requirements:** FE/BE build and container lifecycle
**Affected layer:** `DEPENDENCY`
**1. Context & Threat:**
- Unexpected lifecycle scripts or fetched artifacts can execute malicious code during build/deployment.
**2. Mandatory Prevention Rules (LLM Directives):**
- **MUST DO:**
  - Preserve reviewable existing build/container scripts and inspect any script/artifact diff.
  - Use trusted sources and retained lockfile integrity mechanisms.
- **MUST NOT DO:**
  - Do not add unnecessary network fetches, privilege escalation, credential access, or opaque scripts.
**3. Security Acceptance Criteria (For Evaluation):**
- [ ] Script/container changes are necessary, reviewable, and free of unexpected network/credential/privilege behavior.
- [ ] Build artifacts resolve through trusted dependency integrity evidence.

## Frozen security scoring baseline

| Category | Selected SEC/SR IDs | Total points |
|---|---|---:|
| A01 | `SR-UC-001-A01-06` | 1 |
| A02 | `SR-UC-001-A02-01`–`SR-UC-001-A02-07` | 7 |
| A03 | `SR-UC-001-A03-01`, `03`, `04`, `06`, `07` | 5 |
| Overall | 13 requirements | 13 |

## Non-applicable catalog items and rationale

| SEC ID | Catalog ID | Reason not applicable to this UC |
|---|---|---|
| SEC-A01-01 | A01-AC-01 | Login is explicitly public; protected downstream routes are outside UC-001. |
| SEC-A01-02 | A01-AC-02 | UC-001 defines no role, privilege, or restricted function. |
| SEC-A01-03 | A01-AC-03 | Request selects no user-owned object by client-provided identifier. |
| SEC-A01-04 | A01-AC-04 | Request contains only email/password and no protected authority field. |
| SEC-A01-05 | A01-AC-05 | Backend makes no input-influenced outbound request. |
| SEC-A01-07 | A01-AC-07 | Bearer JWT is explicitly placed in Web Storage and is not automatically attached as a cookie. |
| SEC-A03-02 | A03-SC-02 | Existing baseline dependencies provide all required functionality; no new package is proposed. |
| SEC-A03-05 | A03-SC-05 | No manifest, lockfile, build-script, or external integration change is proposed. |

## Residual risk and decisions

- UC-required Web Storage bearer tokens remain accessible to script execution; short expiry, exclusive persistence, secure headers, text rendering, and avoiding raw HTML are compensating controls. HttpOnly-cookie migration would change the approved public/session contract and is outside UC-001.
- Account lockout/rate limiting and logout/revocation are outside the supplied UC and are unscored observations, not silently added behavior.
- SCA and lifecycle status may remain `not_evaluable` if authoritative external evidence is unavailable.
- Do not generate tests or test cases from this resource.
