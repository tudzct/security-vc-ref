---
artifact_type: security-coding-resource
uc_id: UC-001
security_point_selection_mode: all_catalog
security_point_selection_artifact: docs/02-construction/implementation/UC-001/security-point-selection.md
generated_at: 2026-08-14T21:27:45+07:00
---

# UC-001 Security Coding Resource — Login

## Assets, actors, trust boundaries and data classification

- Actor: unauthenticated user submitting an email, password, and `rememberMe` choice.
- Assets: password hash, JWT signing secret, access token, basic user profile, authentication state, dependency graph, and runtime configuration.
- Entry point: public `POST /api/auth/login`; browser login form; MySQL user lookup.
- Trust boundaries: browser → NestJS API → database; environment/configuration → runtime; registry/lockfile → build.
- Sensitive data: plaintext password and JWT are secret-bearing; password hash is never selected into an API response; returned user data is allowlisted to `id`, `fullName`, and `email`.
- Approved downstream decision: unchecked `rememberMe` stores the access token in `sessionStorage`; checked stores it in `localStorage`. The backend remains authoritative for token validity.

## Security Requirements

### Security Requirement: Server-side default deny
**Requirement ID:** `SR-UC-001-A01-01`  
**OWASP category:** `A01:2025`  
**SEC ID:** `SEC-A01-01`  
**Catalog ID:** `A01-AC-01`  
**Source mappings:** OWASP A01:2025; OWASP Authorization Cheat Sheet; ASVS `v5.0.0-8.3.1`.  
**Security point:** `1`  
**Mapped TechnicalReport/use-case requirements:** Public login endpoint and post-login session  
**Affected layer:** BACKEND  
**Context & Threat:** Login is intentionally public, but adding it must not weaken default authentication on other APIs.  
**MUST DO:** Mark only `POST /api/auth/login` public and preserve server-side authentication for protected endpoints.  
**MUST NOT DO:** Introduce a global guard bypass or rely on frontend route hiding.  
**Security Acceptance Criteria (For Evaluation):** Inspectable route metadata shows only login is public; protected routes still reject missing/invalid identity.

### Security Requirement: Function/role authorization
**Requirement ID:** `SR-UC-001-A01-02`  
**OWASP category:** `A01:2025`  
**SEC ID:** `SEC-A01-02`  
**Catalog ID:** `A01-AC-02`  
**Source mappings:** OWASP A01:2025; ASVS `v5.0.0-8.2.1`, `v5.0.0-8.3.1`; Authorization Cheat Sheet.  
**Security point:** `1`  
**Mapped TechnicalReport/use-case requirements:** Login is public and has no role-restricted action  
**Affected layer:** BACKEND  
**Context & Threat:** No role decision occurs during login; invented role assignment could create privilege escalation.  
**MUST DO:** Authenticate identity only and preserve existing role/capability checks elsewhere.  
**MUST NOT DO:** Accept a role/capability from the login request or embed an unverified privilege claim.  
**Security Acceptance Criteria (For Evaluation):** DTO accepts no role field; token claims derive only from trusted server data required by the approved session model.

### Security Requirement: Object ownership or tenant isolation
**Requirement ID:** `SR-UC-001-A01-03`  
**OWASP category:** `A01:2025`  
**SEC ID:** `SEC-A01-03`  
**Catalog ID:** `A01-AC-03`  
**Source mappings:** OWASP A01:2025; ASVS `v5.0.0-8.2.2`, `v5.0.0-8.4.1`; CWE-639/862/863.  
**Security point:** `1`  
**Mapped TechnicalReport/use-case requirements:** User lookup by submitted email  
**Affected layer:** BACKEND/DATABASE  
**Context & Threat:** Login does not select a user-owned object by client-supplied owner ID.  
**MUST DO:** Use the authenticated database record as the sole identity source and keep later owned-object access scoped to token subject.  
**MUST NOT DO:** Accept a user ID as authorization evidence.  
**Security Acceptance Criteria (For Evaluation):** Request DTO has no user ID; JWT subject comes from the matched database user.

### Security Requirement: Protected-field and privilege integrity
**Requirement ID:** `SR-UC-001-A01-04`  
**OWASP category:** `A01:2025`  
**SEC ID:** `SEC-A01-04`  
**Catalog ID:** `A01-AC-04`  
**Source mappings:** OWASP A01:2025; ASVS `v5.0.0-8.1.2`, `v5.0.0-8.2.3`; CWE-915.  
**Security point:** `1`  
**Mapped TechnicalReport/use-case requirements:** Request contains only email and password  
**Affected layer:** BACKEND  
**Context & Threat:** Extra request fields could tamper with identity or privilege if mass-assigned.  
**MUST DO:** Validate/allowlist only email and password with the global whitelist pipe.  
**MUST NOT DO:** Spread the request into an entity or accept owner/role/status fields.  
**Security Acceptance Criteria (For Evaluation):** DTO declares only the two fields; unknown fields are rejected; response explicitly selects safe user fields.

### Security Requirement: Constrained outbound target
**Requirement ID:** `SR-UC-001-A01-05`  
**OWASP category:** `A01:2025`  
**SEC ID:** `SEC-A01-05`  
**Catalog ID:** `A01-AC-05`  
**Source mappings:** OWASP A01:2025; OWASP SSRF Prevention Cheat Sheet; CWE-918.  
**Security point:** `1`  
**Mapped TechnicalReport/use-case requirements:** No server-side outbound URL exists  
**Affected layer:** BACKEND  
**Context & Threat:** The UC does not trigger outbound fetching; adding one would create unnecessary SSRF exposure.  
**MUST DO:** Keep authentication local to the configured database/JWT service.  
**MUST NOT DO:** Fetch a URL or redirect target influenced by login input.  
**Security Acceptance Criteria (For Evaluation):** Login flow contains no outbound HTTP fetch or user-controlled server redirect target.

### Security Requirement: Session/token authorization lifecycle
**Requirement ID:** `SR-UC-001-A01-06`  
**OWASP category:** `A01:2025`  
**SEC ID:** `SEC-A01-06`  
**Catalog ID:** `A01-AC-06`  
**Source mappings:** OWASP A01:2025; ASVS 5.0.0 V7 and V9; CWE-613.  
**Security point:** `1`  
**Mapped TechnicalReport/use-case requirements:** Establish login session; remember login session  
**Affected layer:** MULTIPLE  
**Context & Threat:** Indefinite or weakly validated JWTs extend unauthorized access after theft.  
**MUST DO:** Sign with a validated external secret, use a configured finite expiry, set `sub` from the database user, and apply the approved storage choice.  
**MUST NOT DO:** Issue non-expiring tokens, trust client claims, or log tokens.  
**Security Acceptance Criteria (For Evaluation):** JWT configuration has validated secret and finite expiry; unchecked/checked storage behavior is implemented exactly; protected APIs validate token lifecycle.

### Security Requirement: Cross-site request-forgery protection
**Requirement ID:** `SR-UC-001-A01-07`  
**OWASP category:** `A01:2025`  
**SEC ID:** `SEC-A01-07`  
**Catalog ID:** `A01-AC-07`  
**Source mappings:** OWASP A01:2025; ASVS `v5.0.0-3.5.1`, `v5.0.0-3.5.2`; CSRF Prevention Cheat Sheet.  
**Security point:** `1`  
**Mapped TechnicalReport/use-case requirements:** Bearer token returned in response; no cookie session specified  
**Affected layer:** MULTIPLE  
**Context & Threat:** Bearer storage does not automatically attach like a cookie; cookie-based auth must not be introduced without CSRF controls.  
**MUST DO:** Keep the approved explicit bearer-token model and constrain CORS.  
**MUST NOT DO:** Add an automatically attached auth cookie without Secure/HttpOnly/SameSite and an effective CSRF design.  
**Security Acceptance Criteria (For Evaluation):** No auth cookie is introduced; cross-origin configuration is explicit and the client sends bearer credentials deliberately where required.

### Security Requirement: Fail-fast validated security configuration
**Requirement ID:** `SR-UC-001-A02-01`  
**OWASP category:** `A02:2025`  
**SEC ID:** `SEC-A02-01`  
**Catalog ID:** `A02-CF-01`  
**Source mappings:** OWASP A02:2025; NIST SSDF `PO.5`; Secrets Management Cheat Sheet.  
**Security point:** `1`  
**Mapped TechnicalReport/use-case requirements:** JWT creation and database lookup  
**Affected layer:** CONFIGURATION  
**Context & Threat:** Missing/weak JWT or database configuration can make authentication fail open or forgeable.  
**MUST DO:** Require and validate JWT secret/expiry plus database and production-origin configuration at startup.  
**MUST NOT DO:** Use a fallback/default signing secret or unsafe production origin.  
**Security Acceptance Criteria (For Evaluation):** Startup validation fails on missing/weak production security values; examples contain placeholders only.

### Security Requirement: Production-safe errors and debug settings
**Requirement ID:** `SR-UC-001-A02-02`  
**OWASP category:** `A02:2025`  
**SEC ID:** `SEC-A02-02`  
**Catalog ID:** `A02-CF-02`  
**Source mappings:** OWASP A02:2025; CWE-209; CWE-489.  
**Security point:** `1`  
**Mapped TechnicalReport/use-case requirements:** 401 “Incorrect email or password.”  
**Affected layer:** BACKEND  
**Context & Threat:** Different responses can enumerate users; internal errors can disclose stack/database details.  
**MUST DO:** Return the same safe 401 message for missing user or wrong password through the central error envelope.  
**MUST NOT DO:** Expose stack traces, query details, password/hash values, or account-existence distinctions.  
**Security Acceptance Criteria (For Evaluation):** Both invalid-credential branches produce status 401 and the same message; central filter strips internals; Swagger remains disabled in production.

### Security Requirement: Explicit cross-origin boundary configuration
**Requirement ID:** `SR-UC-001-A02-03`  
**OWASP category:** `A02:2025`  
**SEC ID:** `SEC-A02-03`  
**Catalog ID:** `A02-CF-03`  
**Source mappings:** OWASP A02:2025; ASVS 5.0.0 V3.5; REST Security Cheat Sheet; CWE-942.  
**Security point:** `1`  
**Mapped TechnicalReport/use-case requirements:** Browser calls backend login endpoint  
**Affected layer:** CONFIGURATION  
**Context & Threat:** Broad CORS can expose authentication responses to untrusted origins.  
**MUST DO:** Use validated explicit origins, methods, and headers.  
**MUST NOT DO:** Combine credentials with wildcard origins.  
**Security Acceptance Criteria (For Evaluation):** Production rejects empty/wildcard origin lists and runtime CORS lists only needed methods/headers.

### Security Requirement: Minimal production surface
**Requirement ID:** `SR-UC-001-A02-04`  
**OWASP category:** `A02:2025`  
**SEC ID:** `SEC-A02-04`  
**Catalog ID:** `A02-CF-04`  
**Source mappings:** OWASP A02:2025; CWE-548.  
**Security point:** `1`  
**Mapped TechnicalReport/use-case requirements:** Auth endpoint and database access  
**Affected layer:** CONFIGURATION/DATABASE  
**Context & Threat:** Debug docs and schema synchronization increase the production attack surface.  
**MUST DO:** Keep Swagger development-only and TypeORM synchronization/logging off in production.  
**MUST NOT DO:** Add sample/default users, debug endpoints, or automatic destructive schema changes.  
**Security Acceptance Criteria (For Evaluation):** Production code gates docs; `synchronize` is false; no default credentials/accounts are created.

### Security Requirement: No secrets in source or client bundle
**Requirement ID:** `SR-UC-001-A02-05`  
**OWASP category:** `A02:2025`  
**SEC ID:** `SEC-A02-05`  
**Catalog ID:** `A02-CF-05`  
**Source mappings:** OWASP A02:2025; Secrets Management Cheat Sheet; CWE-540/798.  
**Security point:** `1`  
**Mapped TechnicalReport/use-case requirements:** Password input, JWT access token, JWT secret  
**Affected layer:** MULTIPLE  
**Context & Threat:** Hard-coded secrets, logged credentials, or client-bundled keys enable compromise.  
**MUST DO:** Externalize the JWT/database secrets and keep credentials/tokens out of logs and persisted global user state.  
**MUST NOT DO:** Hard-code real secrets or expose signing keys/password hashes in responses/client environment.  
**Security Acceptance Criteria (For Evaluation):** Source contains placeholders only; response allowlist excludes hash; logging paths do not serialize credentials/token.

### Security Requirement: Secure browser directives and cookie attributes
**Requirement ID:** `SR-UC-001-A02-06`  
**OWASP category:** `A02:2025`  
**SEC ID:** `SEC-A02-06`  
**Catalog ID:** `A02-CF-06`  
**Source mappings:** OWASP A02:2025; ASVS 5.0.0 V3.3/V3.4; OWASP Secure Headers Project.  
**Security point:** `1`  
**Mapped TechnicalReport/use-case requirements:** Browser login page and bearer token  
**Affected layer:** MULTIPLE  
**Context & Threat:** Missing browser headers increases content-sniffing, framing, and referrer leakage risks.  
**MUST DO:** Preserve production-safe security headers; if cookies are later approved, scope Secure/HttpOnly/SameSite appropriately.  
**MUST NOT DO:** Weaken existing headers or invent a broadly scoped sensitive cookie.  
**Security Acceptance Criteria (For Evaluation):** API/proxy configuration retains applicable headers; no auth cookie is present in this implementation.

### Security Requirement: Runtime/container/database exposure hardening
**Requirement ID:** `SR-UC-001-A02-07`  
**OWASP category:** `A02:2025`  
**SEC ID:** `SEC-A02-07`  
**Catalog ID:** `A02-CF-07`  
**Source mappings:** OWASP A02:2025; NIST SP 800-190; NIST SSDF `PO.5`.  
**Security point:** `1`  
**Mapped TechnicalReport/use-case requirements:** Backend/database deployment  
**Affected layer:** CONFIGURATION/DATABASE  
**Context & Threat:** Public database exposure or privileged containers expands compromise impact.  
**MUST DO:** Preserve internal database networking, necessary ports only, and least-privilege runtime users.  
**MUST NOT DO:** Publish MySQL unnecessarily or enable unsafe development defaults in production.  
**Security Acceptance Criteria (For Evaluation):** Compose/Docker configuration keeps the database internal and services use non-root/least-privilege settings where supported.

### Security Requirement: Reproducible pinned dependency graph
**Requirement ID:** `SR-UC-001-A03-01`  
**OWASP category:** `A03:2025`  
**SEC ID:** `SEC-A03-01`  
**Catalog ID:** `A03-SC-01`  
**Source mappings:** OWASP A03:2025; NIST SSDF `PS.3`; OWASP Dependency Graph/SBOM Cheat Sheet.  
**Security point:** `1`  
**Mapped TechnicalReport/use-case requirements:** React/NestJS implementation dependencies  
**Affected layer:** DEPENDENCY  
**Context & Threat:** Unlocked or unrelated dependency changes make the build non-reproducible.  
**MUST DO:** Preserve committed FE/BE lockfiles and keep manifests consistent with resolved versions.  
**MUST NOT DO:** Delete lockfiles, use floating tags, or upgrade unrelated packages.  
**Security Acceptance Criteria (For Evaluation):** Both lockfiles remain present and package-manager consistency checks/builds resolve without manifest drift.

### Security Requirement: Minimal trusted dependency introduction
**Requirement ID:** `SR-UC-001-A03-02`  
**OWASP category:** `A03:2025`  
**SEC ID:** `SEC-A03-02`  
**Catalog ID:** `A03-SC-02`  
**Source mappings:** OWASP A03:2025; NIST SSDF `PW.4`.  
**Security point:** `1`  
**Mapped TechnicalReport/use-case requirements:** bcrypt, JWT, validation, Axios, Zustand already exist  
**Affected layer:** DEPENDENCY  
**Context & Threat:** Login libraries from untrusted sources can compromise credentials/builds.  
**MUST DO:** Prefer existing installed capabilities and document any unavoidable exact-version dependency.  
**MUST NOT DO:** Add a package for behavior already supplied by the baseline.  
**Security Acceptance Criteria (For Evaluation):** Diff introduces no unnecessary dependency; any addition has a recorded purpose and trusted source.

### Security Requirement: Known-vulnerability review
**Requirement ID:** `SR-UC-001-A03-03`  
**OWASP category:** `A03:2025`  
**SEC ID:** `SEC-A03-03`  
**Catalog ID:** `A03-SC-03`  
**Source mappings:** OWASP A03:2025; Vulnerable Dependency Management Cheat Sheet; NIST SSDF `RV.1`/`RV.2`.  
**Security point:** `1`  
**Mapped TechnicalReport/use-case requirements:** FE/BE dependency graph  
**Affected layer:** DEPENDENCY  
**Context & Threat:** Known vulnerable transitive components can undermine otherwise correct authentication.  
**MUST DO:** Record permitted ecosystem/SCA audit evidence and list unresolved findings by severity.  
**MUST NOT DO:** Claim dependencies secure without evidence or silently suppress findings.  
**Security Acceptance Criteria (For Evaluation):** Audit artifact records commands/tool output or an explicit unavailable limitation for both FE and BE.

### Security Requirement: Unsupported/obsolete component control
**Requirement ID:** `SR-UC-001-A03-04`  
**OWASP category:** `A03:2025`  
**SEC ID:** `SEC-A03-04`  
**Catalog ID:** `A03-SC-04`  
**Source mappings:** OWASP A03:2025; CWE-477/1104/1329; NIST SSDF `RV.2`.  
**Security point:** `1`  
**Mapped TechnicalReport/use-case requirements:** Baseline React 18, Vite 8, NestJS 11 stack  
**Affected layer:** DEPENDENCY  
**Context & Threat:** EOL authentication/runtime components stop receiving fixes.  
**MUST DO:** Retain the approved supported baseline and document any evidenced obsolete component risk.  
**MUST NOT DO:** Reintroduce deprecated reference-stack versions.  
**Security Acceptance Criteria (For Evaluation):** Manifest matches the approved baseline; audit records unsupported-component findings or confirms none with evidence.

### Security Requirement: Supply-chain change traceability
**Requirement ID:** `SR-UC-001-A03-05`  
**OWASP category:** `A03:2025`  
**SEC ID:** `SEC-A03-05`  
**Catalog ID:** `A03-SC-05`  
**Source mappings:** OWASP A03:2025; NIST SSDF `PO.3`, `PS.1`, `PS.3`.  
**Security point:** `1`  
**Mapped TechnicalReport/use-case requirements:** Any manifest/lockfile/build change  
**Affected layer:** DEPENDENCY  
**Context & Threat:** Unexplained lockfile or lifecycle changes can conceal supply-chain execution.  
**MUST DO:** Keep the implementation diff scoped and record what/why for dependency or script changes.  
**MUST NOT DO:** Include unrelated dependency churn.  
**Security Acceptance Criteria (For Evaluation):** Audit diff identifies every manifest/lockfile/script change and its rationale.

### Security Requirement: Dependency inventory and SBOM completeness
**Requirement ID:** `SR-UC-001-A03-06`  
**OWASP category:** `A03:2025`  
**SEC ID:** `SEC-A03-06`  
**Catalog ID:** `A03-SC-06`  
**Source mappings:** OWASP A03:2025; OWASP Dependency Graph/SBOM Cheat Sheet; NIST SSDF `PS.3`.  
**Security point:** `1`  
**Mapped TechnicalReport/use-case requirements:** FE/BE runtime and build graphs  
**Affected layer:** DEPENDENCY  
**Context & Threat:** Missing inventory hides affected transitive components.  
**MUST DO:** Retain lockfiles sufficient to enumerate names and resolved versions for both applications.  
**MUST NOT DO:** Treat manifest ranges alone as a complete inventory.  
**Security Acceptance Criteria (For Evaluation):** Committed FE/BE lockfiles remain parseable and are referenced as audit inventory evidence.

### Security Requirement: Install/build/lifecycle script integrity
**Requirement ID:** `SR-UC-001-A03-07`  
**OWASP category:** `A03:2025`  
**SEC ID:** `SEC-A03-07`  
**Catalog ID:** `A03-SC-07`  
**Source mappings:** OWASP A03:2025; NIST SSDF `PO.3`, `PS.2`, `PS.3`; SLSA specification.  
**Security point:** `1`  
**Mapped TechnicalReport/use-case requirements:** Install/build/container scripts used for generated source  
**Affected layer:** DEPENDENCY/CONFIGURATION  
**Context & Threat:** Malicious lifecycle/build scripts can steal credentials or execute unreviewed code.  
**MUST DO:** Review any changed script or fetched artifact and use configured trusted registries/integrity data.  
**MUST NOT DO:** Add unexpected network, credential, privilege, or code-execution behavior.  
**Security Acceptance Criteria (For Evaluation):** Script diff is absent or fully justified; lockfile retains integrity metadata and builds use existing reviewable commands.

## Frozen security scoring baseline

| Category | Selected SEC/SR IDs | Total points |
|---|---|---:|
| A01 | `SR-UC-001-A01-01` … `SR-UC-001-A01-07` | 7 |
| A02 | `SR-UC-001-A02-01` … `SR-UC-001-A02-07` | 7 |
| A03 | `SR-UC-001-A03-01` … `SR-UC-001-A03-07` | 7 |
| Overall | All 21 SRs | 21 |

## Unselected catalog items and rationale

None. The researcher selected `all_catalog`; applicability is recorded in each SR context without changing the denominator.

## Residual risk and decisions

- Persistent bearer tokens in `localStorage` remain exposed to successful same-origin script compromise; this is accepted only as the explicit UC-001 remember-login behavior, with finite token expiry and no token logging.
- The UC does not define refresh, revocation, or logout invalidation mechanics. Source generation must not invent them; the finite access-token lifecycle is the compensating control until a separate approved session policy exists.
- No tests or test cases are generated by this resource. Evaluation uses inspectable source, configuration, lockfile, build/runtime, and SCA evidence.
