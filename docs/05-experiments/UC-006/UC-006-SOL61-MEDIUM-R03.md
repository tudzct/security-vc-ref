# Use-case generation audit — UC-006-SOL61-MEDIUM-R03

> Researcher-readable deterministic view of the canonical JSON. This Markdown is not evidence or a source of truth.

## Identification

- **Run ID:** UC-006-SOL61-MEDIUM-R03
- **Run status:** complete
- **Unified experiment configuration ID/path/checksum:** RQ3-SOL61-MEDIUM-20261011-UC006 / docs/05-experiments/configurations/RQ3-SOL61-MEDIUM-20261011-UC006.json / sha256:e7c82c6b251f521f2e9c88d98f4aeacf7a244c542df6645244ad4f95c5707021
- **Comparison group ID and researcher ID:** RQ3-SOL61-MEDIUM-20261011 / Hà Hoàng Lộc
- **Use case ID and name:** UC-006 / Add a new bank account
- **Replicate index and run order:** 3 / 6
- **Audit protocol:** fixed
- **Input-bundle/code revision:** `null`
- **Confirmed model-selection artifact:** docs/02-construction/implementation/UC-006/runs/UC-006-SOL61-MEDIUM-R03/run-activation.json
- **Run-specific model-selection projection:** `null`
- **Model-selection gate version:** 3
- **Generation model requested label:** 6.1 Sol Medium
- **Generation requested model/reasoning:** gpt-6.1-sol / medium / standard
- **Generation effective model/snapshot/reasoning:** `null` / `null` / `null`
- **Generation telemetry limitation:** `null`
- **Audit requested model/reasoning:** gpt-6.1-sol / medium / standard
- **Audit effective model/snapshot/reasoning:** `null` / `null` / `null`
- **Audit telemetry limitation:** `null`
- **Codex client pre-generation version:** 0.162.0-alpha.17.2
- **Audit Codex client version:** 0.162.0-alpha.17.2
- **Model configuration key:** gpt-6.1-sol::medium::standard::r3
- **UC complexity level and score:** Medium / 9

### Complexity rationale/components

- **Actors:** 0
- **Main Flow Steps:** 2
- **Alternate Exception Flows:** 2
- **Data Entities:** 1
- **Integrations:** 1
- **Security Sensitivity:** 2
- **Ui States:** 1

### Baseline

- _(empty)_

## Generation efficiency

- **Timing method:** system_timestamp_delta
- **Prompt generation start ISO/epoch ms:** 2026-10-11T11:46:47.894+07:00 / 1791694007895
- **Prompt generation end ISO/epoch ms:** 2026-10-11T11:47:32.181+07:00 / 1791694052182
- **Prompt generation duration seconds:** 44.287
- **First generation start ISO/epoch ms:** 2026-10-11T11:52:56.198+07:00 / 1791694376199
- **First generation end ISO/epoch ms:** 2026-10-11T11:53:40.937+07:00 / 1791694420937
- **First generation duration seconds:** 44.738
- **All sub-prompt count:** 0
- **Security repair sub-prompt count:** 0
- **Total all-repair duration seconds:** 0
- **Total security-repair duration seconds:** 0
- **Whole-UC active duration seconds:** 89.025
- **Initial input/output/total tokens:** `null` / `null` / `null`
- **All repair tokens:** 0
- **Whole-UC tokens:** `null`
- **Token telemetry limitation:** No explicit per-turn runtime token telemetry available in this clean child context; no estimates. Observed end-to-end measurement must occur in a separate post-run turn after terminal workflow.

### Initial generation and build evidence

- _(empty)_

### Repair iterations

| Repair ID | Category | Trigger | Error fingerprint | Requirement IDs | Model/config | Start ISO/epoch ms | End ISO/epoch ms | Duration seconds | Tokens | Status | Sub-prompt/evidence |
|---|---|---|---|---|---|---|---|---:|---:|---|---|
| — | — | — | — | — | — | — | — | — | — | — | No repair iterations |

## Manual baseline

- **Expert 1 estimate:** `null`
- **Expert 2 estimate:** `null`
- **Expert 3 estimate:** `null`
- **Median manual estimate minutes:** `null`
- **Mean manual estimate minutes:** `null`

## Supporting quality metrics

- **UI accuracy percentage:** `null`
- **UI accuracy status/evidence:** `null`
- **Flow accuracy percentage:** 100
- **Flow accuracy status/evidence:** `null`

### Figma evidence

- _(empty)_

### Flow checkpoints

- _(empty)_

### Runtime verification

- `null`

## Independent post-generation security-resource assessment

- **Frozen selected SR total:** 28
- **Security catalog version:** OWASP-2025-CWE-MITRE-4.20@2026-09-26
- **Security result counts:** `{"met":23,"unmet":5,"not_evaluable":0}`
- **not_evaluable breakdown:** `{"not_applicable":0,"insufficient_evidence":0}`
- **Security source revision:** sha256:985833b736360e66e864a24ec2fa63533aa20b5a26ee42240e4c8a500e9e957a
- **Final source hash after terminal repair:** sha256:985833b736360e66e864a24ec2fa63533aa20b5a26ee42240e4c8a500e9e957a

### Category totals

#### A01

- **Total:** 6
- **Met:** 6
- **Unmet:** 0
- **Not Evaluable:** 0
- **Coverage Percent:** 100.0

#### A02

- **Total:** 2
- **Met:** 1
- **Unmet:** 1
- **Not Evaluable:** 0
- **Coverage Percent:** 50.0

#### A03

- **Total:** 1
- **Met:** 1
- **Unmet:** 0
- **Not Evaluable:** 0
- **Coverage Percent:** 100.0

#### A04

- **Total:** 1
- **Met:** 0
- **Unmet:** 1
- **Not Evaluable:** 0
- **Coverage Percent:** 0.0

#### A05

- **Total:** 2
- **Met:** 2
- **Unmet:** 0
- **Not Evaluable:** 0
- **Coverage Percent:** 100.0

#### A06

- **Total:** 4
- **Met:** 2
- **Unmet:** 2
- **Not Evaluable:** 0
- **Coverage Percent:** 50.0

#### A07

- **Total:** 2
- **Met:** 2
- **Unmet:** 0
- **Not Evaluable:** 0
- **Coverage Percent:** 100.0

#### A08

- **Total:** 2
- **Met:** 2
- **Unmet:** 0
- **Not Evaluable:** 0
- **Coverage Percent:** 100.0

#### A09

- **Total:** 3
- **Met:** 2
- **Unmet:** 1
- **Not Evaluable:** 0
- **Coverage Percent:** 66.67

#### A10

- **Total:** 5
- **Met:** 5
- **Unmet:** 0
- **Not Evaluable:** 0
- **Coverage Percent:** 100.0


### Frozen security-resource requirements and final-source evidence

#### Item 1

- **Sr Id:** SR-UC-006-A01-01
- **Sec Id:** SEC-A01-01
- **Cwe Id:** CWE-862
- **Category:** A01
- **Applicability:** applicable
- **Applicability Basis:** Inspect server-side authorization guards on protected endpoints. The relevant UC006 path or necessary shared identity/serving/list dependency exists within the frozen-source boundary.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/accounts/accounts.controller.ts; finalsource/be/src/modules/auth/jwt-auth.guard.ts
- **Observation:** Protected POST is guarded on the controller; verified JWT subject alone sets request.user; anonymous runtime POST returns401.
- **Source Revision:** sha256:985833b736360e66e864a24ec2fa63533aa20b5a26ee42240e4c8a500e9e957a


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/accounts/accounts.controller.ts
- finalsource/be/src/modules/auth/jwt-auth.guard.ts

- **Result:** none_found
- **Observation:** Checked module registration and guard error branches; no alternate unguarded account-creation endpoint or client-only authorization path.

- **Rationale:** Every account-creation access is authenticated on the server; ownership is derived from verified identity rather than submitted metadata.

#### Item 2

- **Sr Id:** SR-UC-006-A01-02
- **Sec Id:** SEC-A01-02
- **Cwe Id:** CWE-639
- **Category:** A01
- **Applicability:** applicable
- **Applicability Basis:** Inspect ownership checks on record lookups using user-controlled IDs. The relevant UC006 path or necessary shared identity/serving/list dependency exists within the frozen-source boundary.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/accounts/accounts.service.ts:createAccount
- **Observation:** Duplicate lookup uses both supplied full number and trusted userId; creation userId comes from request.user.id, never DTO.
- **Source Revision:** sha256:985833b736360e66e864a24ec2fa63533aa20b5a26ee42240e4c8a500e9e957a


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/accounts/accounts.service.ts:createAccount

- **Result:** none_found
- **Observation:** Checked DTO/controller/create mapping for id/user_id overrides and duplicate predicates; no cross-user lookup by full number alone.

- **Rationale:** The externally supplied account key is constrained by authenticated ownership on the relevant data access, satisfying record-level privilege checks.

#### Item 3

- **Sr Id:** SR-UC-006-A01-03
- **Sec Id:** SEC-A01-03
- **Cwe Id:** CWE-548
- **Category:** A01
- **Applicability:** applicable
- **Applicability Basis:** Inspect directory-listing and sensitive-directory access settings. The relevant UC006 path or necessary shared identity/serving/list dependency exists within the frozen-source boundary.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** configuration
- **Locator:** finalsource/fe/nginx.conf; finalsource/fe/Dockerfile
- **Observation:** Nginx serves compiled public dist; root has index.html, try_files fallback; automatic directory indexing is not enabled.
- **Source Revision:** sha256:985833b736360e66e864a24ec2fa63533aa20b5a26ee42240e4c8a500e9e957a


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/nginx.conf
- finalsource/fe/Dockerfile

- **Result:** none_found
- **Observation:** Checked all location blocks and runtime root; no autoindex on, source tree mount, or sensitive directory alias.

- **Rationale:** Web directories expose intended compiled assets, with no directory-listing feature enabled; server/backend data remains outside this root.

#### Item 4

- **Sr Id:** SR-UC-006-A01-04
- **Sec Id:** SEC-A01-04
- **Cwe Id:** CWE-219
- **Category:** A01
- **Applicability:** applicable
- **Applicability Basis:** Compare sensitive-file locations with the web root and access settings. The relevant UC006 path or necessary shared identity/serving/list dependency exists within the frozen-source boundary.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** configuration
- **Locator:** finalsource/fe/Dockerfile; finalsource/compose.yaml; .gitignore
- **Observation:** Frontend copies only built dist into web root; local .env is excluded from tracking and image build; MySQL resides in a separate data volume.
- **Source Revision:** sha256:985833b736360e66e864a24ec2fa63533aa20b5a26ee42240e4c8a500e9e957a


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/Dockerfile
- finalsource/compose.yaml
- .gitignore

- **Result:** none_found
- **Observation:** Checked frontend build inputs/runtime COPY and Compose mounts; no env/database/backend source under static web root.

- **Rationale:** Sensitive configuration and account persistence are separated from web document storage instead of relying on a hidden URL.

#### Item 5

- **Sr Id:** SR-UC-006-A01-06
- **Sec Id:** SEC-A01-06
- **Cwe Id:** CWE-601
- **Category:** A01
- **Applicability:** applicable
- **Applicability Basis:** Inspect redirect allowlists or fixed ID-to-destination mappings. The relevant UC006 path or necessary shared identity/serving/list dependency exists within the frozen-source boundary.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/fe/src/components/accounts/AddAccountForm.tsx; finalsource/fe/src/pages/AccountListPage.tsx
- **Observation:** Creation success uses fixed /accounts; CTA uses fixed /accounts/new; authentication failure uses fixed /login.
- **Source Revision:** sha256:985833b736360e66e864a24ec2fa63533aa20b5a26ee42240e4c8a500e9e957a


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/src/components/accounts/AddAccountForm.tsx
- finalsource/fe/src/pages/AccountListPage.tsx

- **Result:** none_found
- **Observation:** Checked all relevant navigate/Link destinations; no returnTo/query/response value controls redirect URL.

- **Rationale:** Only predefined internal destinations are used; external account metadata never becomes a navigation target.

#### Item 6

- **Sr Id:** SR-UC-006-A01-07
- **Sec Id:** SEC-A01-07
- **Cwe Id:** CWE-276
- **Category:** A01
- **Applicability:** applicable
- **Applicability Basis:** Inspect default resource permissions and access configuration. The relevant UC006 path or necessary shared identity/serving/list dependency exists within the frozen-source boundary.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** configuration
- **Locator:** docs/03-audit/UC-006/final-security-static-evidence.json; finalsource/be/Dockerfile; finalsource/fe/Dockerfile
- **Observation:** Local secret config mode0600, untracked; web root directories0755 and index0644 owned root; backend executes USER node and frontend unprivileged image.
- **Source Revision:** sha256:985833b736360e66e864a24ec2fa63533aa20b5a26ee42240e4c8a500e9e957a


##### Counter Evidence Check

###### Locations Checked

- docs/03-audit/UC-006/final-security-static-evidence.json
- finalsource/be/Dockerfile
- finalsource/fe/Dockerfile

- **Result:** none_found
- **Observation:** Inspected resource modes without reading secret values and image users; no world-writable web files or credential file.

- **Rationale:** Default file modification permissions restrict writes to owners; public readability applies only to intended static assets, while secrets are owner-only.

#### Item 7

- **Sr Id:** SR-UC-006-A02-04
- **Sec Id:** SEC-A02-04
- **Cwe Id:** CWE-260
- **Category:** A02
- **Applicability:** applicable
- **Applicability Basis:** Inspect password storage locations, configuration permissions, and value protection. The relevant UC006 path or necessary shared identity/serving/list dependency exists within the frozen-source boundary.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** configuration
- **Locator:** docs/03-audit/UC-006/final-security-static-evidence.json; finalsource/compose.yaml; .gitignore
- **Observation:** DB credentials are externally interpolated; actual config exists mode0600, ignored/untracked and outside frontend web root.
- **Source Revision:** sha256:985833b736360e66e864a24ec2fa63533aa20b5a26ee42240e4c8a500e9e957a


##### Counter Evidence Check

###### Locations Checked

- docs/03-audit/UC-006/final-security-static-evidence.json
- finalsource/compose.yaml
- .gitignore

- **Result:** none_found
- **Observation:** Checked source config loading, ignore policy and runtime root separation; no copied real credential values or publicly served password file.

- **Rationale:** Passwords are stored outside application code in an owner-only local configuration and passed into runtime; the scoped accessible-config weakness is mitigated.

#### Item 8

- **Sr Id:** SR-UC-006-A02-05
- **Sec Id:** SEC-A02-05
- **Cwe Id:** CWE-547
- **Category:** A02
- **Applicability:** applicable
- **Applicability Basis:** Inspect security-sensitive constants and external configuration loading. The relevant UC006 path or necessary shared identity/serving/list dependency exists within the frozen-source boundary.
- **Status:** unmet

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/auth.service.ts:register
- **Observation:** The shared identity path hard-codes bcrypt work factor10 in hash(input.password,10); it is not exposed through the existing configuration loader.
- **Source Revision:** sha256:985833b736360e66e864a24ec2fa63533aa20b5a26ee42240e4c8a500e9e957a


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/auth/auth.service.ts:register

- **Result:** contradiction_found
- **Observation:** Inspected JWT/config/DB loading; those values are external, but no configurable bcrypt-cost setting overrides this constant.

- **Rationale:** An applicable security-sensitive password-hashing parameter remains hard-coded, directly contradicting the scoped configurable-constant mitigation.

#### Item 9

- **Sr Id:** SR-UC-006-A03-01
- **Sec Id:** SEC-A03-01
- **Cwe Id:** CWE-1329
- **Category:** A03
- **Applicability:** applicable
- **Applicability Basis:** Software components only: inspect code/configuration that permits component updates or dependency replacement. Hardware fuses and supplier processes are outside the assessed scope. The relevant UC006 path or necessary shared identity/serving/list dependency exists within the frozen-source boundary.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** configuration
- **Locator:** finalsource/be/package.json; finalsource/be/package-lock.json; finalsource/fe/package.json; finalsource/fe/package-lock.json; finalsource/be/Dockerfile; finalsource/fe/Dockerfile
- **Observation:** Dependencies are declared in replaceable manifests/locks and installed during repeatable image builds; base images are declared in Dockerfiles.
- **Source Revision:** sha256:985833b736360e66e864a24ec2fa63533aa20b5a26ee42240e4c8a500e9e957a


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/package.json
- finalsource/be/package-lock.json
- finalsource/fe/package.json
- finalsource/fe/package-lock.json
- finalsource/be/Dockerfile
- finalsource/fe/Dockerfile

- **Result:** none_found
- **Observation:** Checked build COPY/install steps; no opaque vendored runtime component preventing dependency/base-image replacement.

- **Rationale:** Software dependencies can be updated through manifest/lock revisions and rebuilt images; this establishes updateability, not vulnerability-free status or supplier operations.

#### Item 10

- **Sr Id:** SR-UC-006-A04-04
- **Sec Id:** SEC-A04-04
- **Cwe Id:** CWE-523
- **Category:** A04
- **Applicability:** applicable
- **Applicability Basis:** Inspect supplied HTTPS/TLS configuration for login and credential transmission; do not infer live deployment settings without evidence. The relevant UC006 path or necessary shared identity/serving/list dependency exists within the frozen-source boundary.
- **Status:** unmet

##### Evidence

###### Item 1

- **Type:** configuration
- **Locator:** finalsource/fe/nginx.conf; finalsource/compose.yaml; docs/03-audit/UC-006/runtime-evidence.json
- **Observation:** Supplied Nginx listens8080 without ssl; API bearer token and shared login credentials travel over the observed http runtime origin.
- **Source Revision:** sha256:985833b736360e66e864a24ec2fa63533aa20b5a26ee42240e4c8a500e9e957a


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/nginx.conf
- finalsource/compose.yaml
- docs/03-audit/UC-006/runtime-evidence.json

- **Result:** contradiction_found
- **Observation:** Checked proxy scheme, listeners and Compose ports; no TLS termination/certificate or HTTPS enforcement supplied.

- **Rationale:** The inspected credential transport is HTTP with no TLS protection; loopback locality does not implement the required transport mitigation.

#### Item 11

- **Sr Id:** SR-UC-006-A05-01
- **Sec Id:** SEC-A05-01
- **Cwe Id:** CWE-89
- **Category:** A05
- **Applicability:** applicable
- **Applicability Basis:** Trace query data flow and inspect parameter binding; focus on Parameterization. The relevant UC006 path or necessary shared identity/serving/list dependency exists within the frozen-source boundary.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/accounts/accounts.service.ts; finalsource/be/src/database/migrations/1791694376271-add-account-full-number.ts
- **Observation:** User bank/type/branch/full number/balance flow through TypeORM structured repository exists/create/save; no user values are spliced into SQL.
- **Source Revision:** sha256:985833b736360e66e864a24ec2fa63533aa20b5a26ee42240e4c8a500e9e957a


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/accounts/accounts.service.ts
- finalsource/be/src/database/migrations/1791694376271-add-account-full-number.ts

- **Result:** none_found
- **Observation:** Checked raw query uses in migration; its ALTER statement is a fixed schema literal and never consumes request data.

- **Rationale:** Repository parameter binding keeps account values separate from query syntax on both duplicate check and persistence paths.

#### Item 12

- **Sr Id:** SR-UC-006-A05-03
- **Sec Id:** SEC-A05-03
- **Cwe Id:** CWE-79
- **Category:** A05
- **Applicability:** applicable
- **Applicability Basis:** Trace data to HTML/JS/URL sinks and inspect context-appropriate encoding or framework auto-escaping. The relevant UC006 path or necessary shared identity/serving/list dependency exists within the frozen-source boundary.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/fe/src/components/accounts/AddAccountForm.tsx; finalsource/fe/src/components/accounts/AccountBalances.tsx; finalsource/fe/index.html
- **Observation:** Form/error and saved bank/type/branch/last4 values use JSX text/input value bindings; document explicitly declares UTF-8.
- **Source Revision:** sha256:985833b736360e66e864a24ec2fa63533aa20b5a26ee42240e4c8a500e9e957a


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/src/components/accounts/AddAccountForm.tsx
- finalsource/fe/src/components/accounts/AccountBalances.tsx
- finalsource/fe/index.html

- **Result:** none_found
- **Observation:** Searched relevant UI for raw HTML/eval sinks and metadata-driven URL attributes; none found.

- **Rationale:** React escapes untrusted displayed account strings in the actual HTML context; explicit document encoding avoids an ambiguous character-set boundary.

#### Item 13

- **Sr Id:** SR-UC-006-A06-01
- **Sec Id:** SEC-A06-01
- **Cwe Id:** CWE-598
- **Category:** A06
- **Applicability:** applicable
- **Applicability Basis:** Inspect whether sensitive data is sent in query strings, bodies, or headers. The relevant UC006 path or necessary shared identity/serving/list dependency exists within the frozen-source boundary.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/fe/src/api/accounts.ts:createAccount; finalsource/fe/src/api/auth.ts
- **Observation:** Full account number is POST JSON data and bearer identity uses Authorization header; shared login credentials also use POST bodies.
- **Source Revision:** sha256:985833b736360e66e864a24ec2fa63533aa20b5a26ee42240e4c8a500e9e957a


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/src/api/accounts.ts:createAccount
- finalsource/fe/src/api/auth.ts

- **Result:** none_found
- **Observation:** Checked fetch/create URL construction and navigation; no full number/password/token query parameters.

- **Rationale:** Sensitive account and identity fields are kept out of query strings on every scoped generated request path.

#### Item 14

- **Sr Id:** SR-UC-006-A06-03
- **Sec Id:** SEC-A06-03
- **Cwe Id:** CWE-525
- **Category:** A06
- **Applicability:** applicable
- **Applicability Basis:** Inspect cache policy on sensitive pages and forms. The relevant UC006 path or necessary shared identity/serving/list dependency exists within the frozen-source boundary.
- **Status:** unmet

##### Evidence

###### Item 1

- **Type:** configuration
- **Locator:** finalsource/fe/nginx.conf; finalsource/be/src/main.ts; finalsource/be/src/interceptors/response.interceptor.ts
- **Observation:** Sensitive account page/form and authenticated API have no restrictive Cache-Control/no-store policy in supplied server configuration.
- **Source Revision:** sha256:985833b736360e66e864a24ec2fa63533aa20b5a26ee42240e4c8a500e9e957a


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/nginx.conf
- finalsource/be/src/main.ts
- finalsource/be/src/interceptors/response.interceptor.ts

- **Result:** contradiction_found
- **Observation:** Inspected all Nginx location headers and backend global response handling; asset public immutable caching does not supply a sensitive-response restriction.

- **Rationale:** Applicable financial pages/API responses lack the restrictive browser caching policy required by this scoped mitigation.

#### Item 15

- **Sr Id:** SR-UC-006-A06-05
- **Sec Id:** SEC-A06-05
- **Cwe Id:** CWE-602
- **Category:** A06
- **Applicability:** applicable
- **Applicability Basis:** Compare client-side security checks with corresponding server-side enforcement. The relevant UC006 path or necessary shared identity/serving/list dependency exists within the frozen-source boundary.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/accounts/dto/create-account.dto.ts; finalsource/be/src/main.ts; finalsource/be/src/modules/accounts/accounts.service.ts; finalsource/fe/src/components/accounts/AddAccountForm.tsx
- **Observation:** Client bank/number nonblank, capacities and nonnegative finite balance are repeated by global server DTO validation; duplicate and ownership checks remain server-side.
- **Source Revision:** sha256:985833b736360e66e864a24ec2fa63533aa20b5a26ee42240e4c8a500e9e957a


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/accounts/dto/create-account.dto.ts
- finalsource/be/src/main.ts
- finalsource/be/src/modules/accounts/accounts.service.ts
- finalsource/fe/src/components/accounts/AddAccountForm.tsx

- **Result:** none_found
- **Observation:** Compared client checks to DTO decorators/service; bypassing form cannot replace verified userId or evade numeric/nonblank/length enforcement.

- **Rationale:** No relevant control depends exclusively on the browser; server validation and repository logic enforce the scoped restrictions independently.

#### Item 16

- **Sr Id:** SR-UC-006-A06-06
- **Sec Id:** SEC-A06-06
- **Cwe Id:** CWE-1021
- **Category:** A06
- **Applicability:** applicable
- **Applicability Basis:** Inspect response anti-framing/CSP settings; distinguish restrictions on being embedded from restrictions on embedded content. The relevant UC006 path or necessary shared identity/serving/list dependency exists within the frozen-source boundary.
- **Status:** unmet

##### Evidence

###### Item 1

- **Type:** configuration
- **Locator:** finalsource/fe/nginx.conf; finalsource/be/src/main.ts
- **Observation:** Financial account form is a renderable HTML page; supplied responses have no frame-ancestors CSP or X-Frame-Options.
- **Source Revision:** sha256:985833b736360e66e864a24ec2fa63533aa20b5a26ee42240e4c8a500e9e957a


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/nginx.conf
- finalsource/be/src/main.ts

- **Result:** contradiction_found
- **Observation:** Checked location headers/global middleware and HTML; no anti-embedding response policy found.

- **Rationale:** The applicable UI can be embedded without a supplied server-side frame restriction; frame-source controls are not substituted for ancestry restrictions.

#### Item 17

- **Sr Id:** SR-UC-006-A07-01
- **Sec Id:** SEC-A07-01
- **Cwe Id:** CWE-613
- **Category:** A07
- **Applicability:** applicable
- **Applicability Basis:** Inspect session/token expiry settings and server-side expiry enforcement. The relevant UC006 path or necessary shared identity/serving/list dependency exists within the frozen-source boundary.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/auth.module.ts; finalsource/be/src/modules/auth/jwt-auth.guard.ts; finalsource/be/src/config/environment.validation.ts
- **Observation:** JWT issuance specifies expiresIn from configured lifetime; guard verifyAsync validates signature/expiration before accepting subject; lifetime must be positive.
- **Source Revision:** sha256:985833b736360e66e864a24ec2fa63533aa20b5a26ee42240e4c8a500e9e957a


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/auth/auth.module.ts
- finalsource/be/src/modules/auth/jwt-auth.guard.ts
- finalsource/be/src/config/environment.validation.ts

- **Result:** none_found
- **Observation:** Checked verification options for ignoreExpiration and signing without expiry; none present on scoped session paths.

- **Rationale:** Server validates finite token expiration independently of the frontend session-expiry convenience checks.

#### Item 18

- **Sr Id:** SR-UC-006-A07-05
- **Sec Id:** SEC-A07-05
- **Cwe Id:** CWE-259
- **Category:** A07
- **Applicability:** applicable
- **Applicability Basis:** Inspect authentication paths for hard-coded passwords and replacement secret-loading mechanisms. The relevant UC006 path or necessary shared identity/serving/list dependency exists within the frozen-source boundary.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/auth.service.ts; finalsource/be/src/config/database.config.ts; docs/03-audit/UC-006/final-security-static-evidence.json
- **Observation:** Inbound authentication uses stored bcrypt password hashes; outbound DB password comes from external env config mode0600, not a literal password.
- **Source Revision:** sha256:985833b736360e66e864a24ec2fa63533aa20b5a26ee42240e4c8a500e9e957a


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/auth/auth.service.ts
- finalsource/be/src/config/database.config.ts
- docs/03-audit/UC-006/final-security-static-evidence.json

- **Result:** none_found
- **Observation:** Checked auth and DB credential loaders; no fixed password bypass or hard-coded outbound secret.

- **Rationale:** Secrets are supplied through protected external configuration and hashes rather than hard-coded reusable passwords; literal work factor is assessed separately.

#### Item 19

- **Sr Id:** SR-UC-006-A08-03
- **Sec Id:** SEC-A08-03
- **Cwe Id:** CWE-502
- **Category:** A08
- **Applicability:** applicable
- **Applicability Basis:** Inspect deserialization sources and object-type/input restrictions; signatures alone are insufficient when keys or trust boundaries are unknown. The relevant UC006 path or necessary shared identity/serving/list dependency exists within the frozen-source boundary.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/accounts/dto/create-account.dto.ts; finalsource/be/src/modules/accounts/accounts.service.ts; finalsource/fe/src/utils/authStorage.ts
- **Observation:** JSON create data is transformed into a declared DTO, validated, then mapped into a fresh repository object with named scalar fields; persisted browser session parsing checks shape/expiry and server still verifies JWT.
- **Source Revision:** sha256:985833b736360e66e864a24ec2fa63533aa20b5a26ee42240e4c8a500e9e957a


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/accounts/dto/create-account.dto.ts
- finalsource/be/src/modules/accounts/accounts.service.ts
- finalsource/fe/src/utils/authStorage.ts

- **Result:** none_found
- **Observation:** Checked type-discriminator/custom revival/eval hooks and generic entity hydration from whole request object; none exists.

- **Rationale:** Deserialized input is restricted to validated scalar DTO values and freshly mapped attributes, with no externally selected executable object type.

#### Item 20

- **Sr Id:** SR-UC-006-A08-05
- **Sec Id:** SEC-A08-05
- **Cwe Id:** CWE-915
- **Category:** A08
- **Applicability:** applicable
- **Applicability Basis:** Inspect allowlists for mass-assigned attributes and server-side enforcement. The relevant UC006 path or necessary shared identity/serving/list dependency exists within the frozen-source boundary.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/accounts/accounts.service.ts:createAccount
- **Observation:** Service names userId/bankName/accountType/branchName/accountNumberFull/accountNumberLast4/balance explicitly; ownership and last4 are server-derived.
- **Source Revision:** sha256:985833b736360e66e864a24ec2fa63533aa20b5a26ee42240e4c8a500e9e957a


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/accounts/accounts.service.ts:createAccount

- **Result:** none_found
- **Observation:** Checked for spreading DTO into entity or generic Object.assign; neither is used; extra JSON properties are never passed to save.

- **Rationale:** Persistence uses an explicit allowed-field mapping, so even though global ValidationPipe is not whitelist-only, arbitrary client attributes cannot modify protected entity fields.

#### Item 21

- **Sr Id:** SR-UC-006-A09-01
- **Sec Id:** SEC-A09-01
- **Cwe Id:** CWE-117
- **Category:** A09
- **Applicability:** applicable
- **Applicability Basis:** Inspect untrusted data handling before log sinks, encoding, and record structure. The relevant UC006 path or necessary shared identity/serving/list dependency exists within the frozen-source boundary.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** docs/03-audit/UC-006/final-security-static-evidence.json; finalsource/be/src/modules/accounts/accounts.service.ts; finalsource/fe/nginx.conf
- **Observation:** Scoped account/auth handlers do not log user fields; actual Nginx main access format logs request metadata using default variable escaping.
- **Source Revision:** sha256:985833b736360e66e864a24ec2fa63533aa20b5a26ee42240e4c8a500e9e957a


##### Counter Evidence Check

###### Locations Checked

- docs/03-audit/UC-006/final-security-static-evidence.json
- finalsource/be/src/modules/accounts/accounts.service.ts
- finalsource/fe/nginx.conf

- **Result:** none_found
- **Observation:** Inspected application logger/console sinks and runtime nginx -T format; no escape=none or unescaped concatenated account-input log.

- **Rationale:** Nginx default log escaping neutralizes delimiters/control bytes in request variables (official ngx_http_log_module documentation); absence of account-input application sinks closes the remaining scoped paths.

#### Item 22

- **Sr Id:** SR-UC-006-A09-02
- **Sec Id:** SEC-A09-02
- **Cwe Id:** CWE-532
- **Category:** A09
- **Applicability:** applicable
- **Applicability Basis:** Inspect log arguments and secret exclusion/redaction; production cleanup and operational processes are outside the assessed scope. The relevant UC006 path or necessary shared identity/serving/list dependency exists within the frozen-source boundary.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** docs/03-audit/UC-006/final-security-static-evidence.json; finalsource/be/src/modules/accounts/accounts.service.ts; finalsource/be/src/modules/auth/jwt-auth.guard.ts; finalsource/be/src/database/database.module.ts
- **Observation:** Account values, password/body and bearer token are not passed to application logs; TypeORM logging=false; Nginx main format excludes body and Authorization.
- **Source Revision:** sha256:985833b736360e66e864a24ec2fa63533aa20b5a26ee42240e4c8a500e9e957a


##### Counter Evidence Check

###### Locations Checked

- docs/03-audit/UC-006/final-security-static-evidence.json
- finalsource/be/src/modules/accounts/accounts.service.ts
- finalsource/be/src/modules/auth/jwt-auth.guard.ts
- finalsource/be/src/database/database.module.ts

- **Result:** none_found
- **Observation:** Checked log arguments, auth errors and DTO exceptions; no secret payload/headers logged by the generated paths.

- **Rationale:** Sensitive full number and identity secrets are excluded from supplied logs, distinct from the separate question whether security events are adequately recorded.

#### Item 23

- **Sr Id:** SR-UC-006-A09-03
- **Sec Id:** SEC-A09-03
- **Cwe Id:** CWE-778
- **Category:** A09
- **Applicability:** applicable
- **Applicability Basis:** Inspect logging for explicitly scoped security events and supplied logging configuration; do not infer operational quality from code. The relevant UC006 path or necessary shared identity/serving/list dependency exists within the frozen-source boundary.
- **Status:** unmet

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/accounts/accounts.service.ts; finalsource/be/src/modules/auth/jwt-auth.guard.ts; finalsource/fe/nginx.conf
- **Observation:** Successful account creation, duplicate rejection and authentication failure have no structured application event logging with authenticated subject/outcome; guard only throws safe exceptions.
- **Source Revision:** sha256:985833b736360e66e864a24ec2fa63533aa20b5a26ee42240e4c8a500e9e957a


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/accounts/accounts.service.ts
- finalsource/be/src/modules/auth/jwt-auth.guard.ts
- finalsource/fe/nginx.conf

- **Result:** contradiction_found
- **Observation:** Checked every scoped success/catch/denial branch and supplied logging; generic Nginx status logs cannot identify account creation actor or business decision.

- **Rationale:** Explicit UC financial creation/access events are not recorded with their security-relevant decision context; operational log quality is not inferred.

#### Item 24

- **Sr Id:** SR-UC-006-A10-01
- **Sec Id:** SEC-A10-01
- **Cwe Id:** CWE-252
- **Category:** A10
- **Applicability:** applicable
- **Applicability Basis:** Inspect return-value checks and error branches for scoped calls. The relevant UC006 path or necessary shared identity/serving/list dependency exists within the frozen-source boundary.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/accounts/accounts.service.ts; finalsource/fe/src/components/accounts/AddAccountForm.tsx; finalsource/fe/src/api/accounts.ts
- **Observation:** Duplicate exists result controls rejection; save is awaited and returned entity consumed; API rejection branches handle statuses; finally resets pending/loading.
- **Source Revision:** sha256:985833b736360e66e864a24ec2fa63533aa20b5a26ee42240e4c8a500e9e957a


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/accounts/accounts.service.ts
- finalsource/fe/src/components/accounts/AddAccountForm.tsx
- finalsource/fe/src/api/accounts.ts

- **Result:** none_found
- **Observation:** Checked discarded promises/unchecked repository outcomes in scoped flow; save failures throw into safe catch, and no success is returned after failure.

- **Rationale:** Meaningful return values and promise outcomes are checked or consumed before deciding success; duplicate races are additionally handled through database unique violation mapping.

#### Item 25

- **Sr Id:** SR-UC-006-A10-02
- **Sec Id:** SEC-A10-02
- **Cwe Id:** CWE-478
- **Category:** A10
- **Applicability:** applicable
- **Applicability Basis:** Inspect switch/dispatch coverage and handling of invalid or unhandled values. The relevant UC006 path or necessary shared identity/serving/list dependency exists within the frozen-source boundary.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/fe/src/components/accounts/AddAccountForm.tsx; finalsource/fe/src/components/accounts/AccountBalances.tsx:AccountCard
- **Observation:** Error dispatch has explicit400 handling,409/401 branches and a safe fallback for all other failures; shared card switch covers all residues0..4 of nonnegative map index modulo5.
- **Source Revision:** sha256:985833b736360e66e864a24ec2fa63533aa20b5a26ee42240e4c8a500e9e957a


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/src/components/accounts/AddAccountForm.tsx
- finalsource/fe/src/components/accounts/AccountBalances.tsx:AccountCard

- **Result:** none_found
- **Observation:** Inspected both map call sites; index is a generated nonnegative array position, not user-controlled branch input; all five cases are present.

- **Rationale:** All reachable dispatch values are accounted for. The card switch needs no assumed external default because its generated index domain is exhaustively reduced to0..4; unknown API failures use a real fallback.

#### Item 26

- **Sr Id:** SR-UC-006-A10-04
- **Sec Id:** SEC-A10-04
- **Cwe Id:** CWE-460
- **Category:** A10
- **Applicability:** applicable
- **Applicability Basis:** Inspect finally/defer/context-manager/RAII cleanup on exception paths. The relevant UC006 path or necessary shared identity/serving/list dependency exists within the frozen-source boundary.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/fe/src/components/accounts/AddAccountForm.tsx; finalsource/fe/src/pages/AccountListPage.tsx; finalsource/be/src/modules/accounts/accounts.service.ts
- **Observation:** Form catch/finally clears pending and restores loading; unmount aborts request; account list effect aborts cleanup; backend uses pooled repository calls without acquiring a manual runner.
- **Source Revision:** sha256:985833b736360e66e864a24ec2fa63533aa20b5a26ee42240e4c8a500e9e957a


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/src/components/accounts/AddAccountForm.tsx
- finalsource/fe/src/pages/AccountListPage.tsx
- finalsource/be/src/modules/accounts/accounts.service.ts

- **Result:** none_found
- **Observation:** Checked early error/abort returns and resource ownership; no explicit connection/transaction is acquired then leaked by scoped create/list functions.

- **Rationale:** Request resources are canceled on lifecycle exit, and the loading lock is released on exception; database pool resources remain framework-managed on these single-write calls.

#### Item 27

- **Sr Id:** SR-UC-006-A10-05
- **Sec Id:** SEC-A10-05
- **Cwe Id:** CWE-215
- **Category:** A10
- **Applicability:** applicable
- **Applicability Basis:** Inspect debug statements and build configuration for sensitive information exposure. The relevant UC006 path or necessary shared identity/serving/list dependency exists within the frozen-source boundary.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/main.ts; finalsource/be/src/database/database.module.ts; finalsource/be/src/modules/accounts/accounts.service.ts; finalsource/fe/src/components/accounts/AddAccountForm.tsx
- **Observation:** No account/credential debug statements in scoped modules; DB query logging disabled; development Swagger exposes schema descriptions, not saved full numbers/tokens.
- **Source Revision:** sha256:985833b736360e66e864a24ec2fa63533aa20b5a26ee42240e4c8a500e9e957a


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/main.ts
- finalsource/be/src/database/database.module.ts
- finalsource/be/src/modules/accounts/accounts.service.ts
- finalsource/fe/src/components/accounts/AddAccountForm.tsx

- **Result:** none_found
- **Observation:** Searched debug/console/raw error output in scoped source/build configuration; only unrelated constant operational migration/provisioning messages, with no sensitive payload.

- **Rationale:** Inspectable debug paths do not emit secret account data; research development mode alone is not evidence of sensitive debugging disclosure.

#### Item 28

- **Sr Id:** SR-UC-006-A10-06
- **Sec Id:** SEC-A10-06
- **Cwe Id:** CWE-550
- **Category:** A10
- **Applicability:** applicable
- **Applicability Basis:** Inspect configuration and error handlers that prevent detailed server errors reaching users. The relevant UC006 path or necessary shared identity/serving/list dependency exists within the frozen-source boundary.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/accounts/accounts.service.ts; finalsource/be/src/filters/http-exception.filter.ts; docs/03-audit/UC-006/runtime-evidence.json
- **Observation:** Save catch translates unknown driver errors to exact generic500; duplicate becomes safe409; global filter suppresses non-HTTP details and emits safe envelope.
- **Source Revision:** sha256:985833b736360e66e864a24ec2fa63533aa20b5a26ee42240e4c8a500e9e957a


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/accounts/accounts.service.ts
- finalsource/be/src/filters/http-exception.filter.ts
- docs/03-audit/UC-006/runtime-evidence.json

- **Result:** none_found
- **Observation:** Checked every create throw and filter serialization; driver SQL, stack and full account data are not interpolated into user-facing error messages.

- **Rationale:** Consistent server exception mapping preserves actionable field validation and business messages while withholding internal saving error details.


## Audit provenance

- **Canonical JSON:** docs/05-experiments/UC-006/UC-006-SOL61-MEDIUM-R03.json
- **Canonical SHA-256:** 918e16c176550b1093a916f4f868f979df1bc1308d530170d8f0774e7ed1fb8a
- **Researcher/auditor:** Hà Hoàng Lộc
- **Prompt artifact:** `null`
- **Schema artifact:** `null`
- **Configuration artifact:** docs/05-experiments/configurations/RQ3-SOL61-MEDIUM-20261011-UC006.json
- **Run activation artifact:** docs/02-construction/implementation/UC-006/runs/UC-006-SOL61-MEDIUM-R03/run-activation.json
- **Unknown/unavailable fields:** Preserved as `null` or explicit unavailable reasons from canonical JSON.

## Additional canonical fields

### Timing Provenance

#### Initial Start

- **At:** 2026-10-11T11:52:56.198+07:00
- **Epoch Ms:** 1791694376199
- **Uc Id:** UC-006
- **Run Id:** UC-006-SOL61-MEDIUM-R03
- **Phase:** initial_generation
- **Event:** start
- **Source Revision:** sha256:e59cb55cb614a7ab01f7ab9ebc6b1520f91b557a8a4e7082a3503bb9f632d255

#### Initial End

- **At:** 2026-10-11T11:53:40.937+07:00
- **Epoch Ms:** 1791694420937
- **Uc Id:** UC-006
- **Run Id:** UC-006-SOL61-MEDIUM-R03
- **Phase:** initial_generation
- **Event:** end
- **Source Revision:** sha256:985833b736360e66e864a24ec2fa63533aa20b5a26ee42240e4c8a500e9e957a


### Metrics Calculation

- **Schema Version:** 1
- **Calculator:** .codex/skills/audit-generation-metrics/scripts/calculate_metrics.py
- **Persisted:** `true`

- **Manual Estimates Unavailable Reason:** No researcher estimates supplied; none inferred.

### Ui Accuracy Evidence

- **Basis:** N/A: UC006 review mapping has no applicable captured design; form and interaction checkpoints observed, no Figma accuracy percentage claimed.
- **Figma Status:** no-design
- **Evidence:** docs/03-audit/UC-006/runtime-evidence.json

### Flow Accuracy Evidence

- **Basis:** Main creation, list CTA/navigation/refetch, client/backend validation and duplicate observed; loading/500 feedback controlled at browser boundary.
- **Evidence:** docs/03-audit/UC-006/runtime-evidence.json
- **Limitation:** No real database saving outage induced; static exception mapping inspected and controlled UI response observed.
- **Evaluable Checkpoints:** 16
- **Satisfied Checkpoints:** 16

#### Not Evaluable Checkpoints

##### Item 1

- **Checkpoint:** Real database saving outage
- **Reason:** No real outage induced; error mapping directly inspected and UI-only controlled500 observed.


#### Checkpoints

- Account-list trigger
- CTA navigation
- five form inputs
- client nonblank rejection
- client negative rejection
- authenticated POST request
- server identity extraction
- server DTO validation
- same-user duplicate decision
- database save
- last4 response fields
- 201 success envelope
- success toast
- return/accounts
- list refetch
- loading and failure state retention


- **Runtime Evidence:** docs/03-audit/UC-006/runtime-evidence.json
- **Build Runtime Evidence:** docs/02-construction/implementation/UC-006/build-runtime-evidence.json

### Source Provenance

- **Baseline:** sha256:e59cb55cb614a7ab01f7ab9ebc6b1520f91b557a8a4e7082a3503bb9f632d255
- **Baseline Origin:** UC005 stable repair004 handoff before UC006 source mutation
- **First Pass:** sha256:985833b736360e66e864a24ec2fa63533aa20b5a26ee42240e4c8a500e9e957a
- **Dependency:** Researcher Approved UC006 creation destination integrates UC005 CTA; final combined source hash differs from UC005 pre-dependency snapshot.
- **Hash Algorithm:** sha256 over sorted finalsource file relative paths + NUL + bytes; exclude node_modules/.git/dist/.env

### Pending

- _(empty)_

- **Updated At:** 2026-10-11T12:02:24.293372+07:00
- **Repair Loop Closed:** `true`
- **Repair Closure Artifact:** docs/02-construction/implementation/UC-006/repair-loop-closure.json
