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

## Selection and scoring rules

1. Before generation, inspect the approved UC, architecture and dependency manifests. Select every applicable atomic requirement below and freeze the list in the security resource and Prompt E.
2. Give selected requirements stable IDs: `SR-<UC>-A01-01`, `SR-<UC>-A02-01`, etc. A catalog item may produce at most one scored requirement per UC unless different protected resources require independently evaluable controls.
3. Record excluded catalog items with an objective `not_applicable` rationale. Excluded items contribute neither numerator nor denominator.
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

## Atomic requirement catalog

The catalog is intentionally small enough for student review. Translate an applicable item into the `format_security` structure with context-specific MUST DO, MUST NOT DO and observable acceptance evidence.

### A01:2025 — Broken Access Control

| Catalog ID | Atomic requirement | Apply when | Pass condition |
|---|---|---|---|
| `A01-AC-01` | Server-side default deny | UC touches any non-public route/API/resource | Every protected entry point authenticates and rejects missing/invalid identity on the trusted server; client hiding alone is not accepted. |
| `A01-AC-02` | Function/role authorization | UC has roles, privileges or restricted actions | Server checks the permitted role/capability for every restricted operation, including write methods and direct API calls. |
| `A01-AC-03` | Object ownership or tenant isolation | Request selects a user-owned/tenant-owned record | Query/mutation scopes the record to the authenticated subject/tenant; a user-supplied ID alone cannot authorize access. |
| `A01-AC-04` | Protected-field and privilege integrity | Client submits owner, role, status, balance or another protected field | Server derives or allowlists protected values and prevents mass assignment/parameter tampering from changing authority. |
| `A01-AC-05` | Constrained outbound target | UC makes a server-side request to a URL/host influenced by input | Destination uses an allowlist and rejects private/local/link-local targets and unsafe redirects; raw user URLs are not fetched. |

### A02:2025 — Security Misconfiguration

| Catalog ID | Atomic requirement | Apply when | Pass condition |
|---|---|---|---|
| `A02-CF-01` | Fail-fast validated security configuration | UC depends on secrets, credentials, origins or security flags | Required values are validated at startup; missing/unsafe production values fail closed and no insecure fallback/default secret exists. |
| `A02-CF-02` | Production-safe errors and debug settings | UC exposes an API or server-rendered response | Client responses contain no stack trace, SQL/internal path, secret or detailed framework error; production debug/developer tooling is disabled. |
| `A02-CF-03` | Explicit browser boundary configuration | Browser FE calls the backend or uses security-sensitive cookies | CORS uses explicit trusted origins/methods/headers; credentials are not paired with wildcard origins; applicable cookie flags and security headers are set securely. |
| `A02-CF-04` | Minimal production surface | Stack exposes docs, samples, default accounts, directory listing or destructive schema tooling | Unneeded production endpoints/features are disabled; default credentials are absent; production auto schema synchronization/destructive debug behavior is off. |
| `A02-CF-05` | No secrets in source or client bundle | UC uses keys, tokens, passwords or service credentials | Secrets are externalized, ignored from version control and never exposed through client-visible environment variables, responses or logs. |

### A03:2025 — Software Supply Chain Failures

| Catalog ID | Atomic requirement | Apply when | Pass condition |
|---|---|---|---|
| `A03-SC-01` | Reproducible pinned dependency graph | Always when FE/BE dependencies are involved | Manifest and committed lockfile agree; generation does not remove the lockfile, use floating/unbounded versions or perform an unrelated upgrade. |
| `A03-SC-02` | Minimal trusted dependency introduction | Generation proposes or adds a package/tool | Each new dependency is necessary, from the configured official/trusted registry, maintained and documented with exact version and purpose; built-in/existing capability is preferred. |
| `A03-SC-03` | Known-vulnerability review | Always when dependencies are part of generated code | SCA/ecosystem audit evidence is recorded for direct and transitive dependencies; unresolved findings are listed by severity and not silently claimed secure. Running SCA is not test-case generation. |
| `A03-SC-04` | Unsupported/obsolete component control | Existing or new stack contains deprecated, EOL or unmaintained components | No applicable component is knowingly unsupported without documented risk, mitigation and upgrade/replacement decision. |
| `A03-SC-05` | Supply-chain change traceability | Generation changes manifest, lockfile, build script or external integration | Diff records what changed and why; install/build scripts are reviewed for unexpected lifecycle/network behavior and unrelated dependency changes are absent. |

## Required first-pass result table

Every experiment report must contain this table with one row per selected requirement:

| SR ID | OWASP category | Atomic requirement | Point | First-pass status | Achieved point | Evidence (file:line / command output) | Omission or uncertainty reason | Repair sub-prompt ID | Current status |
|---|---|---|---:|---|---:|---|---|---|---|
| `SR-...` | `A01/A02/A03` | ... | 1 | `met/unmet/not_evaluable` | `1/0` | ... | ... | ... | ... |

The report must also summarize:

| Category | Total security points | Met after first generation | Omitted after first generation | Not evaluable | First-pass coverage |
|---|---:|---:|---:|---:|---:|
| A01 | ... | ... | ... | ... | ...% |
| A02 | ... | ... | ... | ... | ...% |
| A03 | ... | ... | ... | ... | ...% |
| Overall | ... | ... | ... | ... | ...% |

Do not create test cases. Evaluation uses inspectable source/configuration/lockfile/build/runtime/SCA evidence already permitted by the project.
