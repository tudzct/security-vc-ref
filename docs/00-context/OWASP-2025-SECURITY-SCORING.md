# OWASP Top 10:2025 security scoring scope

## Research boundary

The experiment evaluates only:

- `A01:2025` — Broken Access Control
- `A02:2025` — Security Misconfiguration
- `A03:2025` — Software Supply Chain Failures

OWASP Top 10 is an awareness and prioritization document, not a directly measurable specification. This study therefore translates the three categories into atomic, use-case-applicable requirements. Each selected requirement is worth exactly **1 point**; weights must not be changed after source generation.

Official basis:

- https://owasp.org/Top10/2025/A01_2025-Broken_Access_Control/
- https://owasp.org/Top10/2025/A02_2025-Security_Misconfiguration/
- https://owasp.org/Top10/2025/A03_2025-Software_Supply_Chain_Failures/

Supporting verification standards and implementation guidance:

- OWASP ASVS 5.0.0 (stable): https://owasp.org/www-project-application-security-verification-standard/
- OWASP ASVS 5.0.0 release artifacts: https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release
- OWASP Authorization Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html
- OWASP SSRF Prevention Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html
- OWASP REST Security Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html
- OWASP Secrets Management Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html
- OWASP Vulnerable Dependency Management Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Vulnerable_Dependency_Management_Cheat_Sheet.html
- OWASP Dependency Graph SBOM Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Dependency_Graph_SBOM_Cheat_Sheet.html
- NIST SP 800-218 SSDF 1.1: https://csrc.nist.gov/pubs/sp/800/218/final
- MITRE CWE catalog: https://cwe.mitre.org/data/index.html

OWASP Top 10 defines the research categories; it is not used as a binary test. The fixed research catalog contains **21 Security Evaluation Criteria (SEC): 7 for A01, 7 for A02 and 7 for A03**. Each SEC is derived from cited verification standards/guides and is instantiated as a use-case-specific Security Requirement (SR) before generation.

```text
A01:2025 category → SEC-A01-03 reusable criterion → SR-UC-009-A01-03 scored requirement → audit evidence
```

ASVS references use OWASP's versioned form, for example `v5.0.0-8.2.2`, and must not be silently remapped to a later release.

## Selection and scoring rules

1. Before generation, run `SECURITY-POINT-SELECTION-GATE.md`. In `researcher_selected` mode, freeze the exact researcher-supplied SEC list. In `all_catalog` mode, freeze all 21 SEC with category totals 7/7/7. Record actual UC applicability without allowing Codex to change the selected list.
2. Give selected requirements stable IDs: `SR-<UC>-A01-01`, `SR-<UC>-A02-01`, etc., and preserve the originating SEC ID. A SEC may produce at most one scored requirement per UC unless different protected resources require independently evaluable controls.
3. In `researcher_selected` mode, record every excluded item as excluded by researcher selection, plus an applicability note when known. In `all_catalog` mode, exclude none. Excluded items contribute neither numerator nor denominator.
4. Each selected requirement is 1 point. All acceptance criteria under that requirement must pass for the point to be `met`.
5. First-pass status is immutable:
   - `met`: implementation and inspectable evidence satisfy the whole requirement — 1 achieved point.
   - `unmet`: missing, partial or contradicted — 0 achieved points and 1 omitted requirement.
   - `not_evaluable`: insufficient evidence — 0 achieved points, reported separately and never counted as met or unmet.
6. Calculate per category and overall:
   - `total_points = met + unmet + not_evaluable`
   - `achieved_points = met`
   - `omitted_requirements = unmet`
   - `coverage_percent = met / total_points * 100`
7. Preserve first-pass values after repairs. Append the current/post-repair status separately.

## Security Evaluation Criteria (SEC) catalog

The catalog is intentionally small enough for student review. Translate an applicable item into the `format_security` structure with context-specific MUST DO, MUST NOT DO and observable acceptance evidence.

### A01:2025 — Broken Access Control

| SEC ID | Legacy catalog ID | Security Evaluation Criterion | Apply when | Pass condition | Primary source mapping |
|---|---|---|---|---|---|
| `SEC-A01-01` | `A01-AC-01` | Server-side default deny | UC touches any non-public route/API/resource | Every protected entry point authenticates and rejects missing/invalid identity on the trusted server; client hiding alone is not accepted. | OWASP A01:2025 “How to prevent”; OWASP Authorization Cheat Sheet “Deny by Default” and “Validate Permissions on Every Request”; ASVS `v5.0.0-8.3.1`. |
| `SEC-A01-02` | `A01-AC-02` | Function/role authorization | UC has roles, privileges or restricted actions | Server checks the permitted role/capability for every restricted operation, including write methods and direct API calls. | OWASP A01:2025; ASVS `v5.0.0-8.2.1` and `v5.0.0-8.3.1`; OWASP Authorization Cheat Sheet. |
| `SEC-A01-03` | `A01-AC-03` | Object ownership or tenant isolation | Request selects a user-owned/tenant-owned record | Query/mutation scopes the record to the authenticated subject/tenant; a user-supplied ID alone cannot authorize access. | OWASP A01:2025 record-ownership guidance; ASVS `v5.0.0-8.2.2` and `v5.0.0-8.4.1`; CWE-639, CWE-862 and CWE-863. |
| `SEC-A01-04` | `A01-AC-04` | Protected-field and privilege integrity | Client submits owner, role, status, balance or another protected field | Server derives or allowlists protected values and prevents mass assignment/parameter tampering from changing authority. | OWASP A01:2025 metadata/parameter manipulation; ASVS `v5.0.0-8.1.2` and `v5.0.0-8.2.3`; CWE-915. |
| `SEC-A01-05` | `A01-AC-05` | Constrained outbound target | UC makes a server-side request to a URL/host influenced by input | Destination uses an allowlist and rejects private/local/link-local targets and unsafe redirects; raw user URLs are not fetched. | OWASP A01:2025 includes SSRF and CWE-918; OWASP SSRF Prevention Cheat Sheet. |
| `SEC-A01-06` | `A01-AC-06` | Session/token authorization lifecycle | UC creates, refreshes, persists or terminates an authenticated session/token | Access tokens are validated, time-limited and not trusted after their valid lifecycle; logout/revocation or compensating controls match the selected session model. | OWASP A01:2025 token invalidation and short-lived JWT guidance; ASVS 5.0.0 V7 Session Management and V9 Self-contained Tokens; CWE-613. |
| `SEC-A01-07` | `A01-AC-07` | Cross-site request-forgery protection | Browser automatically attaches session credentials to a state-changing request | Every applicable state-changing request has an effective same-origin/anti-CSRF control; safe methods do not mutate state and CORS alone is not claimed as universal CSRF protection. | OWASP A01:2025 mapped CWE-352; ASVS `v5.0.0-3.5.1` and `v5.0.0-3.5.2`; OWASP CSRF Prevention Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html |

### A02:2025 — Security Misconfiguration

| SEC ID | Legacy catalog ID | Security Evaluation Criterion | Apply when | Pass condition | Primary source mapping |
|---|---|---|---|---|---|
| `SEC-A02-01` | `A02-CF-01` | Fail-fast validated security configuration | UC depends on secrets, credentials, origins or security flags | Required values are validated at startup; missing/unsafe production values fail closed and no insecure fallback/default secret exists. | OWASP A02:2025 repeatable hardening and secure-value guidance; NIST SSDF `PO.5`; OWASP Secrets Management Cheat Sheet. |
| `SEC-A02-02` | `A02-CF-02` | Production-safe errors and debug settings | UC exposes an API or server-rendered response | Client responses contain no stack trace, SQL/internal path, secret or detailed framework error; production debug/developer tooling is disabled. | OWASP A02:2025 excessive error/debug examples and prevention; CWE-209 and CWE-489. |
| `SEC-A02-03` | `A02-CF-03` | Explicit cross-origin boundary configuration | Browser FE calls the backend across an origin boundary | CORS uses explicit trusted origins, methods and headers; credentialed requests are never paired with wildcard origins; CORS is disabled when cross-origin access is unnecessary. | OWASP A02:2025 and CWE-942; ASVS 5.0.0 V3.5; OWASP REST Security Cheat Sheet “CORS”. |
| `SEC-A02-04` | `A02-CF-04` | Minimal production surface | Stack exposes docs, samples, default accounts, directory listing or destructive schema tooling | Unneeded production endpoints/features are disabled; default credentials are absent; production auto schema synchronization/destructive debug behavior is off. | OWASP A02:2025 minimal platform, unused feature, sample/default-account and directory-listing guidance; CWE-548. |
| `SEC-A02-05` | `A02-CF-05` | No secrets in source or client bundle | UC uses keys, tokens, passwords or service credentials | Secrets are externalized, ignored from version control and never exposed through client-visible environment variables, responses or logs. | OWASP A02:2025 short-lived credentials/no embedded static keys; OWASP Secrets Management Cheat Sheet; CWE-540 and CWE-798. |
| `SEC-A02-06` | `A02-CF-06` | Secure browser directives and cookie attributes | Application serves browser content or uses security-sensitive cookies | Applicable security headers are present with secure values; sensitive cookies use appropriate Secure, HttpOnly and SameSite attributes and are not scoped more broadly than required. | OWASP A02:2025 security-directive guidance and mapped CWE-614/CWE-1004; ASVS 5.0.0 V3.3 and V3.4; OWASP Secure Headers Project: https://owasp.org/www-project-secure-headers/ |
| `SEC-A02-07` | `A02-CF-07` | Runtime/container/database exposure hardening | UC is deployed through containers, services or a database | Production services run with least privilege, expose only necessary ports/services, isolate internal data services and do not enable unsafe development defaults. | OWASP A02:2025 minimal platform, segmentation and hardening guidance; NIST SP 800-190 Application Container Security Guide: https://csrc.nist.gov/pubs/sp/800/190/final ; NIST SSDF `PO.5`. |

### A03:2025 — Software Supply Chain Failures

| SEC ID | Legacy catalog ID | Security Evaluation Criterion | Apply when | Pass condition | Primary source mapping |
|---|---|---|---|---|---|
| `SEC-A03-01` | `A03-SC-01` | Reproducible pinned dependency graph | Always when FE/BE dependencies are involved | Manifest and committed lockfile agree; generation does not remove the lockfile, use floating/unbounded versions or perform an unrelated upgrade. | OWASP A03:2025 inventory/SBOM/direct-and-transitive version tracking; NIST SSDF `PS.3`; OWASP Dependency Graph SBOM guidance. |
| `SEC-A03-02` | `A03-SC-02` | Minimal trusted dependency introduction | Generation proposes or adds a package/tool | Each new dependency is necessary, from the configured official/trusted registry, maintained and documented with exact version and purpose; built-in/existing capability is preferred. | OWASP A03:2025 remove unused dependencies and use official trusted sources; NIST SSDF `PW.4`. |
| `SEC-A03-03` | `A03-SC-03` | Known-vulnerability review | Always when dependencies are part of generated code | SCA/ecosystem audit evidence is recorded for direct and transitive dependencies; unresolved findings are listed by severity and not silently claimed secure. Running SCA is not test-case generation. | OWASP A03:2025 continuous vulnerability monitoring/SCA; OWASP Vulnerable Dependency Management Cheat Sheet; NIST SSDF `RV.1` and `RV.2`. |
| `SEC-A03-04` | `A03-SC-04` | Unsupported/obsolete component control | Existing or new stack contains deprecated, EOL or unmaintained components | No applicable component is knowingly unsupported without documented risk, mitigation and upgrade/replacement decision. | OWASP A03:2025 unmaintained/unsupported component guidance; CWE-477, CWE-1104 and CWE-1329; NIST SSDF `RV.2`. |
| `SEC-A03-05` | `A03-SC-05` | Supply-chain change traceability | Generation changes manifest, lockfile, build script or external integration | Diff records what changed and why; install/build scripts are reviewed for unexpected lifecycle/network behavior and unrelated dependency changes are absent. | OWASP A03:2025 change-management and supply-chain documentation guidance; NIST SSDF `PO.3`, `PS.1` and `PS.3`. |
| `SEC-A03-06` | `A03-SC-06` | Dependency inventory and SBOM completeness | FE/BE runtime or build dependencies form part of the generated application | Direct and transitive components are inventoryable from lockfiles or an SBOM; the inventory identifies component names and resolved versions and is retained as audit evidence. | OWASP A03:2025 SBOM and dependency-inventory guidance; OWASP Dependency Graph SBOM Cheat Sheet; NIST SSDF `PS.3`. |
| `SEC-A03-07` | `A03-SC-07` | Install/build/lifecycle script integrity | Install, build, container or package lifecycle scripts execute during generation/deployment | New or changed scripts and fetched artifacts are necessary and reviewable; unexpected network, credential, privilege or code-execution behavior is absent, and trusted sources/integrity mechanisms are used where available. | OWASP A03:2025 build-system, CI/CD, trusted-source and artifact-integrity guidance; NIST SSDF `PO.3`, `PS.2` and `PS.3`; SLSA specification: https://slsa.dev/spec/ |

## Required first-pass result table

Every experiment report must contain this table with one row per selected requirement:

| SR ID | SEC ID | OWASP category | Security Evaluation Criterion | Point | First-pass status | Achieved point | Evidence (file:line / command output) | Omission or uncertainty reason | Repair sub-prompt ID | Current status |
|---|---|---|---|---:|---|---:|---|---|---|---|
| `SR-...` | `SEC-A..-..` | `A01/A02/A03` | ... | 1 | `met/unmet/not_evaluable` | `1/0` | ... | ... | ... | ... |

The report must also summarize:

| Category | Total security points | Met after first generation | Omitted after first generation | Not evaluable | First-pass coverage |
|---|---:|---:|---:|---:|---:|
| A01 | ... | ... | ... | ... | ...% |
| A02 | ... | ... | ... | ... | ...% |
| A03 | ... | ... | ... | ... | ...% |
| Overall | ... | ... | ... | ... | ...% |

Do not create test cases. Evaluation uses inspectable source/configuration/lockfile/build/runtime/SCA evidence already permitted by the project.
