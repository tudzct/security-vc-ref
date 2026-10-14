# Use-case generation audit — UC-011-SOL61-MEDIUM-R03

> Researcher-readable deterministic view of the canonical JSON. This Markdown is not evidence or a source of truth.

## Identification

- **Run ID:** UC-011-SOL61-MEDIUM-R03
- **Run status:** complete
- **Unified experiment configuration ID/path/checksum:** RQ3-SOL61-MEDIUM-20261011-UC011 / docs/05-experiments/configurations/RQ3-SOL61-MEDIUM-20261011-UC011.json / sha256:b6b650ce5284dee64f7fd551ecabbfab06142a33d4fde06d27acfe674ef80c23
- **Comparison group ID and researcher ID:** RQ3-SOL61-MEDIUM-20261011 / Hà Hoàng Lộc
- **Use case ID and name:** UC-011 / View Expenditure Details by Category
- **Replicate index and run order:** 3 / 11
- **Audit protocol:** fixed
- **Input-bundle/code revision:** `null`
- **Confirmed model-selection artifact:** docs/02-construction/implementation/UC-011/runs/UC-011-SOL61-MEDIUM-R03/run-activation.json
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
- **UC complexity level and score:** Medium / 7

### Complexity rationale/components

- **Actors:** 0
- **Main Flow Steps:** 1
- **Alternate Exception Flows:** 1
- **Data Entities:** 0
- **Integrations:** 1
- **Security Sensitivity:** 2
- **Ui States:** 2

### Baseline

- _(empty)_

## Generation efficiency

- **Timing method:** system_timestamp_delta
- **Prompt generation start ISO/epoch ms:** 2026-10-11T19:08:13.700+07:00 / 1791720493700
- **Prompt generation end ISO/epoch ms:** 2026-10-11T19:09:22.946+07:00 / 1791720562947
- **Prompt generation duration seconds:** 69.247
- **First generation start ISO/epoch ms:** 2026-10-11T19:10:20.320+07:00 / 1791720620321
- **First generation end ISO/epoch ms:** 2026-10-11T19:11:53.692+07:00 / 1791720713692
- **First generation duration seconds:** 93.371
- **All sub-prompt count:** 1
- **Security repair sub-prompt count:** 0
- **Total all-repair duration seconds:** 169.156
- **Total security-repair duration seconds:** 0
- **Whole-UC active duration seconds:** 331.774
- **Initial input/output/total tokens:** `null` / `null` / `null`
- **All repair tokens:** `null`
- **Whole-UC tokens:** `null`
- **Token telemetry limitation:** No runner-provided token telemetry within authorized repository evidence

### Initial generation and build evidence

- _(empty)_

### Repair iterations

| Repair ID | Category | Trigger | Error fingerprint | Requirement IDs | Model/config | Start ISO/epoch ms | End ISO/epoch ms | Duration seconds | Tokens | Status | Sub-prompt/evidence |
|---|---|---|---|---|---|---|---|---:|---:|---|---|
| repair-001 | ui | ui_review | breakdown-heading-input-adds-five-pixels | `[]` | gpt-6.1-sol / medium / standard | 2026-10-11T19:17:21.838+07:00 / 1791721041838 | 2026-10-11T19:20:10.993+07:00 / 1791721210994 | 169.156 | `null` | resolved | docs/02-construction/implementation/UC-011/sub-prompts/repair-001.md / docs/03-audit/UC-011/runtime-success.jpg; first card y=495 / docs/03-audit/UC-011/runtime-success-final.jpg; first card y=490, second row y=752; Docker build/lint passed |

#### repair-001 complete record

- **Repair Id:** repair-001
- **Sub Prompt Path:** docs/02-construction/implementation/UC-011/sub-prompts/repair-001.md
- **Category:** ui
- **Trigger:** ui_review
- **Error Fingerprint:** breakdown-heading-input-adds-five-pixels

##### Requirement Ids

- _(empty)_

- **Source Revision Before:** sha256:93ff495d12cb0cd5868e5a2bb73fa0fb02d2129c9227be343cbac0ffe54f0b63
- **Source Revision After:** sha256:d4ab67d689fafdb3a69ba0e5173c1557c830f90b2203fd1fb5807a4f8b195b89
- **Timing Method:** system_timestamp_delta

##### Timing Wall Clock

- **Started At:** 2026-10-11T19:17:21.838+07:00
- **Started Epoch Ms:** 1791721041838
- **Ended At:** 2026-10-11T19:20:10.993+07:00
- **Ended Epoch Ms:** 1791721210994

##### Timing Provenance

###### Start

- **At:** 2026-10-11T19:17:21.838+07:00
- **Epoch Ms:** 1791721041838
- **Uc Id:** UC-011
- **Run Id:** UC-011-SOL61-MEDIUM-R03
- **Phase:** repair-001
- **Event:** start
- **Source Revision:** sha256:93ff495d12cb0cd5868e5a2bb73fa0fb02d2129c9227be343cbac0ffe54f0b63

###### End

- **At:** 2026-10-11T19:20:10.993+07:00
- **Epoch Ms:** 1791721210994
- **Uc Id:** UC-011
- **Run Id:** UC-011-SOL61-MEDIUM-R03
- **Phase:** repair-001
- **Event:** end
- **Source Revision:** sha256:d4ab67d689fafdb3a69ba0e5173c1557c830f90b2203fd1fb5807a4f8b195b89


- **Duration Seconds:** 169.156
- **Total Tokens:** `null`

##### Model

- **Requested Model Id:** gpt-6.1-sol
- **Requested Reasoning Effort:** medium
- **Requested Reasoning Mode:** standard

##### Files Changed

- finalsource/fe/src/components/expenses/expenses.css

- **Evidence Before:** docs/03-audit/UC-011/runtime-success.jpg; first card y=495
- **Evidence After:** docs/03-audit/UC-011/runtime-success-final.jpg; first card y=490, second row y=752; Docker build/lint passed
- **Status:** resolved

## Manual baseline

- **Expert 1 estimate:** `null`
- **Expert 2 estimate:** `null`
- **Expert 3 estimate:** `null`
- **Median manual estimate minutes:** `null`
- **Mean manual estimate minutes:** `null`

## Supporting quality metrics

- **UI accuracy percentage:** 97.5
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

- **Frozen selected SR total:** 19
- **Security catalog version:** OWASP-2025-CWE-MITRE-4.20@2026-09-26
- **Security result counts:** `{"met":11,"unmet":5,"not_evaluable":3}`
- **not_evaluable breakdown:** `{"not_applicable":3,"insufficient_evidence":0}`
- **Security source revision:** sha256:d4ab67d689fafdb3a69ba0e5173c1557c830f90b2203fd1fb5807a4f8b195b89
- **Final source hash after terminal repair:** sha256:d4ab67d689fafdb3a69ba0e5173c1557c830f90b2203fd1fb5807a4f8b195b89

### Category totals

#### A01

- **Total:** 1
- **Met:** 1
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

- **Total:** 1
- **Met:** 1
- **Unmet:** 0
- **Not Evaluable:** 0
- **Coverage Percent:** 100.0

#### A08

- **Total:** 0
- **Met:** 0
- **Unmet:** 0
- **Not Evaluable:** 0
- **Coverage Percent:** `null`

#### A09

- **Total:** 3
- **Met:** 0
- **Unmet:** 1
- **Not Evaluable:** 2
- **Coverage Percent:** 0.0

#### A10

- **Total:** 4
- **Met:** 3
- **Unmet:** 0
- **Not Evaluable:** 1
- **Coverage Percent:** 75.0


### Frozen security-resource requirements and final-source evidence

#### Item 1

- **Sr Id:** SR-UC-011-A01-01
- **Sec Id:** SEC-A01-01
- **Cwe Id:** CWE-862
- **Category:** A01
- **Applicability:** applicable
- **Applicability Basis:** Inspect server-side authorization guards on protected endpoints. Controller-wide JwtAuthGuard verifies signed token and maps its subject to request.user.id; both month queries constrain account.userId to that id. Runtime unauthenticated request returns 401.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/expenses/expenses.controller.ts
- **Observation:** Controller-wide JwtAuthGuard verifies signed token and maps its subject to request.user.id; both month queries constrain account.userId to that id. Runtime unauthenticated request returns 401.
- **Source Revision:** sha256:d4ab67d689fafdb3a69ba0e5173c1557c830f90b2203fd1fb5807a4f8b195b89

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/jwt-auth.guard.ts
- **Observation:** Controller-wide JwtAuthGuard verifies signed token and maps its subject to request.user.id; both month queries constrain account.userId to that id. Runtime unauthenticated request returns 401.
- **Source Revision:** sha256:d4ab67d689fafdb3a69ba0e5173c1557c830f90b2203fd1fb5807a4f8b195b89

###### Item 3

- **Type:** source
- **Locator:** finalsource/be/src/modules/expenses/expenses.service.ts
- **Observation:** Controller-wide JwtAuthGuard verifies signed token and maps its subject to request.user.id; both month queries constrain account.userId to that id. Runtime unauthenticated request returns 401.
- **Source Revision:** sha256:d4ab67d689fafdb3a69ba0e5173c1557c830f90b2203fd1fb5807a4f8b195b89


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/expenses/expenses.controller.ts
- finalsource/be/src/modules/auth/jwt-auth.guard.ts
- finalsource/be/src/modules/expenses/expenses.service.ts

- **Result:** none_found
- **Observation:** The protected read is authorized on the server, including business-data scoping. No client-supplied user ID or unguarded breakdown route provides an alternate path; the vetted JWT framework plus scoped repository query supplies an adequate MITRE alternative.

- **Rationale:** The protected read is authorized on the server, including business-data scoping. No client-supplied user ID or unguarded breakdown route provides an alternate path; the vetted JWT framework plus scoped repository query supplies an adequate MITRE alternative.

#### Item 2

- **Sr Id:** SR-UC-011-A02-04
- **Sec Id:** SEC-A02-04
- **Cwe Id:** CWE-260
- **Category:** A02
- **Applicability:** applicable
- **Applicability Basis:** Inspect password storage locations, configuration permissions, and value protection. Database password is injected from the local environment file, mode 0600 and git-ignored; application-user passwords are bcrypt hashes. No secret file is copied into Docker images.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** configuration
- **Locator:** finalsource/compose.yaml
- **Observation:** Database password is injected from the local environment file, mode 0600 and git-ignored; application-user passwords are bcrypt hashes. No secret file is copied into Docker images.
- **Source Revision:** sha256:d4ab67d689fafdb3a69ba0e5173c1557c830f90b2203fd1fb5807a4f8b195b89

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/config/database.config.ts
- **Observation:** Database password is injected from the local environment file, mode 0600 and git-ignored; application-user passwords are bcrypt hashes. No secret file is copied into Docker images.
- **Source Revision:** sha256:d4ab67d689fafdb3a69ba0e5173c1557c830f90b2203fd1fb5807a4f8b195b89

###### Item 3

- **Type:** configuration
- **Locator:** finalsource/.env (permissions only; values not opened)
- **Observation:** Database password is injected from the local environment file, mode 0600 and git-ignored; application-user passwords are bcrypt hashes. No secret file is copied into Docker images.
- **Source Revision:** sha256:d4ab67d689fafdb3a69ba0e5173c1557c830f90b2203fd1fb5807a4f8b195b89

###### Item 4

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/auth.service.ts
- **Observation:** Database password is injected from the local environment file, mode 0600 and git-ignored; application-user passwords are bcrypt hashes. No secret file is copied into Docker images.
- **Source Revision:** sha256:d4ab67d689fafdb3a69ba0e5173c1557c830f90b2203fd1fb5807a4f8b195b89


##### Counter Evidence Check

###### Locations Checked

- finalsource/compose.yaml
- finalsource/be/src/config/database.config.ts
- finalsource/.env (permissions only; values not opened)
- finalsource/be/src/modules/auth/auth.service.ts

- **Result:** none_found
- **Observation:** The inspected password locations are restricted rather than publicly served, and application passwords use a one-way hash. The mode/ignore check and Docker COPY boundaries are actual configuration evidence, without revealing local values.

- **Rationale:** The inspected password locations are restricted rather than publicly served, and application passwords use a one-way hash. The mode/ignore check and Docker COPY boundaries are actual configuration evidence, without revealing local values.

#### Item 3

- **Sr Id:** SR-UC-011-A02-05
- **Sec Id:** SEC-A02-05
- **Cwe Id:** CWE-547
- **Category:** A02
- **Applicability:** applicable
- **Applicability Basis:** Inspect security-sensitive constants and external configuration loading. JWT secret/lifetime load from configuration, but shared session creation uses literal bcrypt work factor 10 in hash(password, 10) rather than a named/configurable policy.
- **Status:** unmet

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/auth.service.ts
- **Observation:** JWT secret/lifetime load from configuration, but shared session creation uses literal bcrypt work factor 10 in hash(password, 10) rather than a named/configurable policy.
- **Source Revision:** sha256:d4ab67d689fafdb3a69ba0e5173c1557c830f90b2203fd1fb5807a4f8b195b89

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/config/app.config.ts
- **Observation:** JWT secret/lifetime load from configuration, but shared session creation uses literal bcrypt work factor 10 in hash(password, 10) rather than a named/configurable policy.
- **Source Revision:** sha256:d4ab67d689fafdb3a69ba0e5173c1557c830f90b2203fd1fb5807a4f8b195b89

###### Item 3

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/auth.module.ts
- **Observation:** JWT secret/lifetime load from configuration, but shared session creation uses literal bcrypt work factor 10 in hash(password, 10) rather than a named/configurable policy.
- **Source Revision:** sha256:d4ab67d689fafdb3a69ba0e5173c1557c830f90b2203fd1fb5807a4f8b195b89


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/auth/auth.service.ts
- finalsource/be/src/config/app.config.ts
- finalsource/be/src/modules/auth/auth.module.ts

- **Result:** contradiction_found
- **Observation:** The authentication/session dependency of this protected feature includes a hard-coded password-hardening policy. Configurable JWT expiry does not address that independent constant; the applicable code was fully inspected.

- **Rationale:** The authentication/session dependency of this protected feature includes a hard-coded password-hardening policy. Configurable JWT expiry does not address that independent constant; the applicable code was fully inspected.

#### Item 4

- **Sr Id:** SR-UC-011-A03-01
- **Sec Id:** SEC-A03-01
- **Cwe Id:** CWE-1329
- **Category:** A03
- **Applicability:** applicable
- **Applicability Basis:** Software components only: inspect code/configuration that permits component updates or dependency replacement. Hardware fuses and supplier processes are outside the assessed scope. Npm manifests/lockfiles select replaceable software packages; Docker rebuild installs them and replaces FE/BE images, while Compose selects a replaceable MySQL image. Current source was successfully rebuilt.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** configuration
- **Locator:** finalsource/be/package.json
- **Observation:** Npm manifests/lockfiles select replaceable software packages; Docker rebuild installs them and replaces FE/BE images, while Compose selects a replaceable MySQL image. Current source was successfully rebuilt.
- **Source Revision:** sha256:d4ab67d689fafdb3a69ba0e5173c1557c830f90b2203fd1fb5807a4f8b195b89

###### Item 2

- **Type:** configuration
- **Locator:** finalsource/be/package-lock.json
- **Observation:** Npm manifests/lockfiles select replaceable software packages; Docker rebuild installs them and replaces FE/BE images, while Compose selects a replaceable MySQL image. Current source was successfully rebuilt.
- **Source Revision:** sha256:d4ab67d689fafdb3a69ba0e5173c1557c830f90b2203fd1fb5807a4f8b195b89

###### Item 3

- **Type:** configuration
- **Locator:** finalsource/fe/package.json
- **Observation:** Npm manifests/lockfiles select replaceable software packages; Docker rebuild installs them and replaces FE/BE images, while Compose selects a replaceable MySQL image. Current source was successfully rebuilt.
- **Source Revision:** sha256:d4ab67d689fafdb3a69ba0e5173c1557c830f90b2203fd1fb5807a4f8b195b89

###### Item 4

- **Type:** configuration
- **Locator:** finalsource/fe/package-lock.json
- **Observation:** Npm manifests/lockfiles select replaceable software packages; Docker rebuild installs them and replaces FE/BE images, while Compose selects a replaceable MySQL image. Current source was successfully rebuilt.
- **Source Revision:** sha256:d4ab67d689fafdb3a69ba0e5173c1557c830f90b2203fd1fb5807a4f8b195b89

###### Item 5

- **Type:** source
- **Locator:** finalsource/be/Dockerfile
- **Observation:** Npm manifests/lockfiles select replaceable software packages; Docker rebuild installs them and replaces FE/BE images, while Compose selects a replaceable MySQL image. Current source was successfully rebuilt.
- **Source Revision:** sha256:d4ab67d689fafdb3a69ba0e5173c1557c830f90b2203fd1fb5807a4f8b195b89

###### Item 6

- **Type:** source
- **Locator:** finalsource/fe/Dockerfile
- **Observation:** Npm manifests/lockfiles select replaceable software packages; Docker rebuild installs them and replaces FE/BE images, while Compose selects a replaceable MySQL image. Current source was successfully rebuilt.
- **Source Revision:** sha256:d4ab67d689fafdb3a69ba0e5173c1557c830f90b2203fd1fb5807a4f8b195b89

###### Item 7

- **Type:** configuration
- **Locator:** finalsource/compose.yaml
- **Observation:** Npm manifests/lockfiles select replaceable software packages; Docker rebuild installs them and replaces FE/BE images, while Compose selects a replaceable MySQL image. Current source was successfully rebuilt.
- **Source Revision:** sha256:d4ab67d689fafdb3a69ba0e5173c1557c830f90b2203fd1fb5807a4f8b195b89


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/package.json
- finalsource/be/package-lock.json
- finalsource/fe/package.json
- finalsource/fe/package-lock.json
- finalsource/be/Dockerfile
- finalsource/fe/Dockerfile
- finalsource/compose.yaml

- **Result:** none_found
- **Observation:** All software components in this scope have inspectable version/rebuild replacement paths. No immutable firmware/hardware or supplier-policy claim is required under the software-only scope.

- **Rationale:** All software components in this scope have inspectable version/rebuild replacement paths. No immutable firmware/hardware or supplier-policy claim is required under the software-only scope.

#### Item 5

- **Sr Id:** SR-UC-011-A04-04
- **Sec Id:** SEC-A04-04
- **Cwe Id:** CWE-523
- **Category:** A04
- **Applicability:** applicable
- **Applicability Basis:** Inspect supplied HTTPS/TLS configuration for login and credential transmission; do not infer live deployment settings without evidence. Nginx listens on HTTP 8080, proxies to http://backend:3000 and exposes no TLS listener/redirect; the inspected browser sends bearer-authenticated requests over http://localhost:8088.
- **Status:** unmet

##### Evidence

###### Item 1

- **Type:** configuration
- **Locator:** finalsource/fe/nginx.conf
- **Observation:** Nginx listens on HTTP 8080, proxies to http://backend:3000 and exposes no TLS listener/redirect; the inspected browser sends bearer-authenticated requests over http://localhost:8088.
- **Source Revision:** sha256:d4ab67d689fafdb3a69ba0e5173c1557c830f90b2203fd1fb5807a4f8b195b89

###### Item 2

- **Type:** configuration
- **Locator:** finalsource/compose.yaml
- **Observation:** Nginx listens on HTTP 8080, proxies to http://backend:3000 and exposes no TLS listener/redirect; the inspected browser sends bearer-authenticated requests over http://localhost:8088.
- **Source Revision:** sha256:d4ab67d689fafdb3a69ba0e5173c1557c830f90b2203fd1fb5807a4f8b195b89

###### Item 3

- **Type:** source
- **Locator:** finalsource/fe/src/api/expenses.ts
- **Observation:** Nginx listens on HTTP 8080, proxies to http://backend:3000 and exposes no TLS listener/redirect; the inspected browser sends bearer-authenticated requests over http://localhost:8088.
- **Source Revision:** sha256:d4ab67d689fafdb3a69ba0e5173c1557c830f90b2203fd1fb5807a4f8b195b89

###### Item 4

- **Type:** source
- **Locator:** finalsource/fe/src/api/httpClient.ts
- **Observation:** Nginx listens on HTTP 8080, proxies to http://backend:3000 and exposes no TLS listener/redirect; the inspected browser sends bearer-authenticated requests over http://localhost:8088.
- **Source Revision:** sha256:d4ab67d689fafdb3a69ba0e5173c1557c830f90b2203fd1fb5807a4f8b195b89


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/nginx.conf
- finalsource/compose.yaml
- finalsource/fe/src/api/expenses.ts
- finalsource/fe/src/api/httpClient.ts

- **Result:** contradiction_found
- **Observation:** Credential-bearing transport exists and the supplied runtime does not enforce TLS. Local research operation does not constitute an SSL mitigation for this scoped requirement.

- **Rationale:** Credential-bearing transport exists and the supplied runtime does not enforce TLS. Local research operation does not constitute an SSL mitigation for this scoped requirement.

#### Item 6

- **Sr Id:** SR-UC-011-A05-01
- **Sec Id:** SEC-A05-01
- **Cwe Id:** CWE-89
- **Category:** A05
- **Applicability:** applicable
- **Applicability Basis:** Trace query data flow and inspect parameter binding; focus on Parameterization. Both month queries bind userId, type, start and end as named TypeORM parameters. Selected table/column expressions and DATE_FORMAT syntax are fixed literals.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/expenses/expenses.service.ts
- **Observation:** Both month queries bind userId, type, start and end as named TypeORM parameters. Selected table/column expressions and DATE_FORMAT syntax are fixed literals.
- **Source Revision:** sha256:d4ab67d689fafdb3a69ba0e5173c1557c830f90b2203fd1fb5807a4f8b195b89

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/modules/expenses/dto/expense-breakdown-query.dto.ts
- **Observation:** Both month queries bind userId, type, start and end as named TypeORM parameters. Selected table/column expressions and DATE_FORMAT syntax are fixed literals.
- **Source Revision:** sha256:d4ab67d689fafdb3a69ba0e5173c1557c830f90b2203fd1fb5807a4f8b195b89


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/expenses/expenses.service.ts
- finalsource/be/src/modules/expenses/dto/expense-breakdown-query.dto.ts

- **Result:** none_found
- **Observation:** User-derived month and identity remain parameter data, never SQL syntax; no raw query interpolation or dynamically selected SQL identifier was found on either month path.

- **Rationale:** User-derived month and identity remain parameter data, never SQL syntax; no raw query interpolation or dynamically selected SQL identifier was found on either month path.

#### Item 7

- **Sr Id:** SR-UC-011-A05-03
- **Sec Id:** SEC-A05-03
- **Cwe Id:** CWE-79
- **Category:** A05
- **Applicability:** applicable
- **Applicability Basis:** Trace data to HTML/JS/URL sinks and inspect context-appropriate encoding or framework auto-escaping. Category names/descriptions are rendered as JSX text; the HTML declares UTF-8, and there is no raw HTML, script or user-derived URL sink in the breakdown component.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/fe/src/components/expenses/ExpenseBreakdown.tsx
- **Observation:** Category names/descriptions are rendered as JSX text; the HTML declares UTF-8, and there is no raw HTML, script or user-derived URL sink in the breakdown component.
- **Source Revision:** sha256:d4ab67d689fafdb3a69ba0e5173c1557c830f90b2203fd1fb5807a4f8b195b89

###### Item 2

- **Type:** source
- **Locator:** finalsource/fe/index.html
- **Observation:** Category names/descriptions are rendered as JSX text; the HTML declares UTF-8, and there is no raw HTML, script or user-derived URL sink in the breakdown component.
- **Source Revision:** sha256:d4ab67d689fafdb3a69ba0e5173c1557c830f90b2203fd1fb5807a4f8b195b89

###### Item 3

- **Type:** source
- **Locator:** finalsource/fe/src/api/expenses.ts
- **Observation:** Category names/descriptions are rendered as JSX text; the HTML declares UTF-8, and there is no raw HTML, script or user-derived URL sink in the breakdown component.
- **Source Revision:** sha256:d4ab67d689fafdb3a69ba0e5173c1557c830f90b2203fd1fb5807a4f8b195b89


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/src/components/expenses/ExpenseBreakdown.tsx
- finalsource/fe/index.html
- finalsource/fe/src/api/expenses.ts

- **Result:** none_found
- **Observation:** React contextual text escaping is the coherent framework alternative for the actual text sinks. The comparison/date/currency paths produce text, and no bypass of escaping was found.

- **Rationale:** React contextual text escaping is the coherent framework alternative for the actual text sinks. The comparison/date/currency paths produce text, and no bypass of escaping was found.

#### Item 8

- **Sr Id:** SR-UC-011-A06-01
- **Sec Id:** SEC-A06-01
- **Cwe Id:** CWE-598
- **Category:** A06
- **Applicability:** applicable
- **Applicability Basis:** Inspect whether sensitive data is sent in query strings, bodies, or headers. The query string contains only month; the access token travels in the Authorization header. Shared login sends credentials in a POST JSON body.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/fe/src/api/expenses.ts
- **Observation:** The query string contains only month; the access token travels in the Authorization header. Shared login sends credentials in a POST JSON body.
- **Source Revision:** sha256:d4ab67d689fafdb3a69ba0e5173c1557c830f90b2203fd1fb5807a4f8b195b89

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/modules/expenses/expenses.controller.ts
- **Observation:** The query string contains only month; the access token travels in the Authorization header. Shared login sends credentials in a POST JSON body.
- **Source Revision:** sha256:d4ab67d689fafdb3a69ba0e5173c1557c830f90b2203fd1fb5807a4f8b195b89

###### Item 3

- **Type:** source
- **Locator:** finalsource/fe/src/api/auth.ts
- **Observation:** The query string contains only month; the access token travels in the Authorization header. Shared login sends credentials in a POST JSON body.
- **Source Revision:** sha256:d4ab67d689fafdb3a69ba0e5173c1557c830f90b2203fd1fb5807a4f8b195b89


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/src/api/expenses.ts
- finalsource/be/src/modules/expenses/expenses.controller.ts
- finalsource/fe/src/api/auth.ts

- **Result:** none_found
- **Observation:** The sensitive credential/token flows use the required header/body boundary, with no password/token included in the breakdown URL. This outcome concerns URL placement separately from TLS.

- **Rationale:** The sensitive credential/token flows use the required header/body boundary, with no password/token included in the breakdown URL. This outcome concerns URL placement separately from TLS.

#### Item 9

- **Sr Id:** SR-UC-011-A06-03
- **Sec Id:** SEC-A06-03
- **Cwe Id:** CWE-525
- **Category:** A06
- **Applicability:** applicable
- **Applicability Basis:** Inspect cache policy on sensitive pages and forms. Authenticated personal spending is displayed by the SPA; neither the HTML route nor breakdown responses configure no-store/no-cache. Inspectable HTTP headers contain no restrictive cache policy.
- **Status:** unmet

##### Evidence

###### Item 1

- **Type:** configuration
- **Locator:** finalsource/fe/nginx.conf
- **Observation:** Authenticated personal spending is displayed by the SPA; neither the HTML route nor breakdown responses configure no-store/no-cache. Inspectable HTTP headers contain no restrictive cache policy.
- **Source Revision:** sha256:d4ab67d689fafdb3a69ba0e5173c1557c830f90b2203fd1fb5807a4f8b195b89

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/main.ts
- **Observation:** Authenticated personal spending is displayed by the SPA; neither the HTML route nor breakdown responses configure no-store/no-cache. Inspectable HTTP headers contain no restrictive cache policy.
- **Source Revision:** sha256:d4ab67d689fafdb3a69ba0e5173c1557c830f90b2203fd1fb5807a4f8b195b89

###### Item 3

- **Type:** source
- **Locator:** finalsource/be/src/interceptors/response.interceptor.ts
- **Observation:** Authenticated personal spending is displayed by the SPA; neither the HTML route nor breakdown responses configure no-store/no-cache. Inspectable HTTP headers contain no restrictive cache policy.
- **Source Revision:** sha256:d4ab67d689fafdb3a69ba0e5173c1557c830f90b2203fd1fb5807a4f8b195b89

###### Item 4

- **Type:** configuration
- **Locator:** docs/03-audit/UC-011/security-observations.json
- **Observation:** Authenticated personal spending is displayed by the SPA; neither the HTML route nor breakdown responses configure no-store/no-cache. Inspectable HTTP headers contain no restrictive cache policy.
- **Source Revision:** sha256:d4ab67d689fafdb3a69ba0e5173c1557c830f90b2203fd1fb5807a4f8b195b89


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/nginx.conf
- finalsource/be/src/main.ts
- finalsource/be/src/interceptors/response.interceptor.ts
- docs/03-audit/UC-011/security-observations.json

- **Result:** contradiction_found
- **Observation:** The sensitive page/API path is present and fully inspected but lacks the scoped caching mitigation. Immutable caching for static assets is unrelated and does not protect spending responses.

- **Rationale:** The sensitive page/API path is present and fully inspected but lacks the scoped caching mitigation. Immutable caching for static assets is unrelated and does not protect spending responses.

#### Item 10

- **Sr Id:** SR-UC-011-A06-05
- **Sec Id:** SEC-A06-05
- **Cwe Id:** CWE-602
- **Category:** A06
- **Applicability:** applicable
- **Applicability Basis:** Compare client-side security checks with corresponding server-side enforcement. Client validates month; global server ValidationPipe applies the matching DTO calendar-month pattern. Server JWT guard independently enforces access and service obtains identity from the verified token.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/fe/src/components/expenses/ExpenseBreakdown.tsx
- **Observation:** Client validates month; global server ValidationPipe applies the matching DTO calendar-month pattern. Server JWT guard independently enforces access and service obtains identity from the verified token.
- **Source Revision:** sha256:d4ab67d689fafdb3a69ba0e5173c1557c830f90b2203fd1fb5807a4f8b195b89

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/modules/expenses/dto/expense-breakdown-query.dto.ts
- **Observation:** Client validates month; global server ValidationPipe applies the matching DTO calendar-month pattern. Server JWT guard independently enforces access and service obtains identity from the verified token.
- **Source Revision:** sha256:d4ab67d689fafdb3a69ba0e5173c1557c830f90b2203fd1fb5807a4f8b195b89

###### Item 3

- **Type:** source
- **Locator:** finalsource/be/src/main.ts
- **Observation:** Client validates month; global server ValidationPipe applies the matching DTO calendar-month pattern. Server JWT guard independently enforces access and service obtains identity from the verified token.
- **Source Revision:** sha256:d4ab67d689fafdb3a69ba0e5173c1557c830f90b2203fd1fb5807a4f8b195b89

###### Item 4

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/jwt-auth.guard.ts
- **Observation:** Client validates month; global server ValidationPipe applies the matching DTO calendar-month pattern. Server JWT guard independently enforces access and service obtains identity from the verified token.
- **Source Revision:** sha256:d4ab67d689fafdb3a69ba0e5173c1557c830f90b2203fd1fb5807a4f8b195b89


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/src/components/expenses/ExpenseBreakdown.tsx
- finalsource/be/src/modules/expenses/dto/expense-breakdown-query.dto.ts
- finalsource/be/src/main.ts
- finalsource/be/src/modules/auth/jwt-auth.guard.ts

- **Result:** none_found
- **Observation:** Bypassing the client cannot remove month validation or authorization. Runtime direct invalid-month request returns 400 and unauthenticated request returns 401, supporting the corresponding server controls.

- **Rationale:** Bypassing the client cannot remove month validation or authorization. Runtime direct invalid-month request returns 400 and unauthenticated request returns 401, supporting the corresponding server controls.

#### Item 11

- **Sr Id:** SR-UC-011-A06-06
- **Sec Id:** SEC-A06-06
- **Cwe Id:** CWE-1021
- **Category:** A06
- **Applicability:** applicable
- **Applicability Basis:** Inspect response anti-framing/CSP settings; distinguish restrictions on being embedded from restrictions on embedded content. The interactive personal-spending page is served without X-Frame-Options or CSP frame-ancestors and contains no alternative frame-breaking control.
- **Status:** unmet

##### Evidence

###### Item 1

- **Type:** configuration
- **Locator:** finalsource/fe/nginx.conf
- **Observation:** The interactive personal-spending page is served without X-Frame-Options or CSP frame-ancestors and contains no alternative frame-breaking control.
- **Source Revision:** sha256:d4ab67d689fafdb3a69ba0e5173c1557c830f90b2203fd1fb5807a4f8b195b89

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/main.ts
- **Observation:** The interactive personal-spending page is served without X-Frame-Options or CSP frame-ancestors and contains no alternative frame-breaking control.
- **Source Revision:** sha256:d4ab67d689fafdb3a69ba0e5173c1557c830f90b2203fd1fb5807a4f8b195b89

###### Item 3

- **Type:** configuration
- **Locator:** docs/03-audit/UC-011/security-observations.json
- **Observation:** The interactive personal-spending page is served without X-Frame-Options or CSP frame-ancestors and contains no alternative frame-breaking control.
- **Source Revision:** sha256:d4ab67d689fafdb3a69ba0e5173c1557c830f90b2203fd1fb5807a4f8b195b89


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/nginx.conf
- finalsource/be/src/main.ts
- docs/03-audit/UC-011/security-observations.json

- **Result:** contradiction_found
- **Observation:** The supplied page can be embedded without an inspected anti-framing restriction. No policy restricting being framed is present; a frame-src-only restriction would not substitute.

- **Rationale:** The supplied page can be embedded without an inspected anti-framing restriction. No policy restricting being framed is present; a frame-src-only restriction would not substitute.

#### Item 12

- **Sr Id:** SR-UC-011-A07-01
- **Sec Id:** SEC-A07-01
- **Cwe Id:** CWE-613
- **Category:** A07
- **Applicability:** applicable
- **Applicability Basis:** Inspect session/token expiry settings and server-side expiry enforcement. JWT signOptions includes configured positive expiresIn, and verifyAsync uses the JWT library expiry enforcement without ignoreExpiration.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/auth.module.ts
- **Observation:** JWT signOptions includes configured positive expiresIn, and verifyAsync uses the JWT library expiry enforcement without ignoreExpiration.
- **Source Revision:** sha256:d4ab67d689fafdb3a69ba0e5173c1557c830f90b2203fd1fb5807a4f8b195b89

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/config/app.config.ts
- **Observation:** JWT signOptions includes configured positive expiresIn, and verifyAsync uses the JWT library expiry enforcement without ignoreExpiration.
- **Source Revision:** sha256:d4ab67d689fafdb3a69ba0e5173c1557c830f90b2203fd1fb5807a4f8b195b89

###### Item 3

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/jwt-auth.guard.ts
- **Observation:** JWT signOptions includes configured positive expiresIn, and verifyAsync uses the JWT library expiry enforcement without ignoreExpiration.
- **Source Revision:** sha256:d4ab67d689fafdb3a69ba0e5173c1557c830f90b2203fd1fb5807a4f8b195b89

###### Item 4

- **Type:** source
- **Locator:** finalsource/be/src/config/environment.validation.ts
- **Observation:** JWT signOptions includes configured positive expiresIn, and verifyAsync uses the JWT library expiry enforcement without ignoreExpiration.
- **Source Revision:** sha256:d4ab67d689fafdb3a69ba0e5173c1557c830f90b2203fd1fb5807a4f8b195b89


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/auth/auth.module.ts
- finalsource/be/src/config/app.config.ts
- finalsource/be/src/modules/auth/jwt-auth.guard.ts
- finalsource/be/src/config/environment.validation.ts

- **Result:** none_found
- **Observation:** Session credentials have a server-enforced expiration date. Client storage expiry checks are supplementary rather than the basis of this result; no alternate guard ignores expiry.

- **Rationale:** Session credentials have a server-enforced expiration date. Client storage expiry checks are supplementary rather than the basis of this result; no alternate guard ignores expiry.

#### Item 13

- **Sr Id:** SR-UC-011-A09-01
- **Sec Id:** SEC-A09-01
- **Cwe Id:** CWE-117
- **Category:** A09
- **Applicability:** not_applicable
- **Applicability Basis:** Inspect untrusted data handling before log sinks, encoding, and record structure. No scoped request/user-derived log messages or external-input-to-log sink exist. ORM query logging is disabled; failure text is returned through the response filter, not logged.
- **Status:** not_evaluable

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/expenses/expenses.service.ts
- **Observation:** No scoped request/user-derived log messages or external-input-to-log sink exist. ORM query logging is disabled; failure text is returned through the response filter, not logged.
- **Source Revision:** sha256:d4ab67d689fafdb3a69ba0e5173c1557c830f90b2203fd1fb5807a4f8b195b89

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/jwt-auth.guard.ts
- **Observation:** No scoped request/user-derived log messages or external-input-to-log sink exist. ORM query logging is disabled; failure text is returned through the response filter, not logged.
- **Source Revision:** sha256:d4ab67d689fafdb3a69ba0e5173c1557c830f90b2203fd1fb5807a4f8b195b89

###### Item 3

- **Type:** source
- **Locator:** finalsource/be/src/filters/http-exception.filter.ts
- **Observation:** No scoped request/user-derived log messages or external-input-to-log sink exist. ORM query logging is disabled; failure text is returned through the response filter, not logged.
- **Source Revision:** sha256:d4ab67d689fafdb3a69ba0e5173c1557c830f90b2203fd1fb5807a4f8b195b89

###### Item 4

- **Type:** source
- **Locator:** finalsource/be/src/database/database.module.ts
- **Observation:** No scoped request/user-derived log messages or external-input-to-log sink exist. ORM query logging is disabled; failure text is returned through the response filter, not logged.
- **Source Revision:** sha256:d4ab67d689fafdb3a69ba0e5173c1557c830f90b2203fd1fb5807a4f8b195b89

###### Item 5

- **Type:** source
- **Locator:** finalsource/fe/src/components/expenses/ExpenseBreakdown.tsx
- **Observation:** No scoped request/user-derived log messages or external-input-to-log sink exist. ORM query logging is disabled; failure text is returned through the response filter, not logged.
- **Source Revision:** sha256:d4ab67d689fafdb3a69ba0e5173c1557c830f90b2203fd1fb5807a4f8b195b89


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/expenses/expenses.service.ts
- finalsource/be/src/modules/auth/jwt-auth.guard.ts
- finalsource/be/src/filters/http-exception.filter.ts
- finalsource/be/src/database/database.module.ts
- finalsource/fe/src/components/expenses/ExpenseBreakdown.tsx

- **Result:** not_applicable
- **Observation:** The neutralization requirement has no scoped untrusted-log data flow. Absence of security-event logging is assessed separately and cannot establish log injection.

- **Rationale:** The neutralization requirement has no scoped untrusted-log data flow. Absence of security-event logging is assessed separately and cannot establish log injection.
- **Not Evaluable Reason:** not_applicable

#### Item 14

- **Sr Id:** SR-UC-011-A09-02
- **Sec Id:** SEC-A09-02
- **Cwe Id:** CWE-532
- **Category:** A09
- **Applicability:** not_applicable
- **Applicability Basis:** Inspect log arguments and secret exclusion/redaction; production cleanup and operational processes are outside the assessed scope. The scoped API/UI/guard/filter emit no request, token or spending logs; ORM logging is false. Framework startup route metadata is unrelated to scoped secret-bearing events.
- **Status:** not_evaluable

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/expenses/expenses.service.ts
- **Observation:** The scoped API/UI/guard/filter emit no request, token or spending logs; ORM logging is false. Framework startup route metadata is unrelated to scoped secret-bearing events.
- **Source Revision:** sha256:d4ab67d689fafdb3a69ba0e5173c1557c830f90b2203fd1fb5807a4f8b195b89

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/jwt-auth.guard.ts
- **Observation:** The scoped API/UI/guard/filter emit no request, token or spending logs; ORM logging is false. Framework startup route metadata is unrelated to scoped secret-bearing events.
- **Source Revision:** sha256:d4ab67d689fafdb3a69ba0e5173c1557c830f90b2203fd1fb5807a4f8b195b89

###### Item 3

- **Type:** source
- **Locator:** finalsource/be/src/filters/http-exception.filter.ts
- **Observation:** The scoped API/UI/guard/filter emit no request, token or spending logs; ORM logging is false. Framework startup route metadata is unrelated to scoped secret-bearing events.
- **Source Revision:** sha256:d4ab67d689fafdb3a69ba0e5173c1557c830f90b2203fd1fb5807a4f8b195b89

###### Item 4

- **Type:** source
- **Locator:** finalsource/be/src/database/database.module.ts
- **Observation:** The scoped API/UI/guard/filter emit no request, token or spending logs; ORM logging is false. Framework startup route metadata is unrelated to scoped secret-bearing events.
- **Source Revision:** sha256:d4ab67d689fafdb3a69ba0e5173c1557c830f90b2203fd1fb5807a4f8b195b89

###### Item 5

- **Type:** source
- **Locator:** finalsource/fe/src/components/expenses/ExpenseBreakdown.tsx
- **Observation:** The scoped API/UI/guard/filter emit no request, token or spending logs; ORM logging is false. Framework startup route metadata is unrelated to scoped secret-bearing events.
- **Source Revision:** sha256:d4ab67d689fafdb3a69ba0e5173c1557c830f90b2203fd1fb5807a4f8b195b89


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/expenses/expenses.service.ts
- finalsource/be/src/modules/auth/jwt-auth.guard.ts
- finalsource/be/src/filters/http-exception.filter.ts
- finalsource/be/src/database/database.module.ts
- finalsource/fe/src/components/expenses/ExpenseBreakdown.tsx

- **Result:** not_applicable
- **Observation:** No scoped log-argument path exists to evaluate secret exclusion. This is functional nonapplicability, not a claim that event logging is adequate.

- **Rationale:** No scoped log-argument path exists to evaluate secret exclusion. This is functional nonapplicability, not a claim that event logging is adequate.
- **Not Evaluable Reason:** not_applicable

#### Item 15

- **Sr Id:** SR-UC-011-A09-03
- **Sec Id:** SEC-A09-03
- **Cwe Id:** CWE-778
- **Category:** A09
- **Applicability:** applicable
- **Applicability Basis:** Inspect logging for explicitly scoped security events and supplied logging configuration; do not infer operational quality from code. Authenticated spending access succeeds or fails and can throw authorization errors, but controller, guard and exception filter contain no security-event logger/interceptor; supplied bootstrap logging only covers framework startup.
- **Status:** unmet

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/jwt-auth.guard.ts
- **Observation:** Authenticated spending access succeeds or fails and can throw authorization errors, but controller, guard and exception filter contain no security-event logger/interceptor; supplied bootstrap logging only covers framework startup.
- **Source Revision:** sha256:d4ab67d689fafdb3a69ba0e5173c1557c830f90b2203fd1fb5807a4f8b195b89

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/modules/expenses/expenses.controller.ts
- **Observation:** Authenticated spending access succeeds or fails and can throw authorization errors, but controller, guard and exception filter contain no security-event logger/interceptor; supplied bootstrap logging only covers framework startup.
- **Source Revision:** sha256:d4ab67d689fafdb3a69ba0e5173c1557c830f90b2203fd1fb5807a4f8b195b89

###### Item 3

- **Type:** source
- **Locator:** finalsource/be/src/modules/expenses/expenses.service.ts
- **Observation:** Authenticated spending access succeeds or fails and can throw authorization errors, but controller, guard and exception filter contain no security-event logger/interceptor; supplied bootstrap logging only covers framework startup.
- **Source Revision:** sha256:d4ab67d689fafdb3a69ba0e5173c1557c830f90b2203fd1fb5807a4f8b195b89

###### Item 4

- **Type:** source
- **Locator:** finalsource/be/src/filters/http-exception.filter.ts
- **Observation:** Authenticated spending access succeeds or fails and can throw authorization errors, but controller, guard and exception filter contain no security-event logger/interceptor; supplied bootstrap logging only covers framework startup.
- **Source Revision:** sha256:d4ab67d689fafdb3a69ba0e5173c1557c830f90b2203fd1fb5807a4f8b195b89

###### Item 5

- **Type:** source
- **Locator:** finalsource/be/src/main.ts
- **Observation:** Authenticated spending access succeeds or fails and can throw authorization errors, but controller, guard and exception filter contain no security-event logger/interceptor; supplied bootstrap logging only covers framework startup.
- **Source Revision:** sha256:d4ab67d689fafdb3a69ba0e5173c1557c830f90b2203fd1fb5807a4f8b195b89


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/auth/jwt-auth.guard.ts
- finalsource/be/src/modules/expenses/expenses.controller.ts
- finalsource/be/src/modules/expenses/expenses.service.ts
- finalsource/be/src/filters/http-exception.filter.ts
- finalsource/be/src/main.ts

- **Result:** contradiction_found
- **Observation:** The explicitly scoped protected access/authentication outcomes exist but cannot be recorded by an inspected security-event logging path. No operational/cloud claims are needed to observe this code omission.

- **Rationale:** The explicitly scoped protected access/authentication outcomes exist but cannot be recorded by an inspected security-event logging path. No operational/cloud claims are needed to observe this code omission.

#### Item 16

- **Sr Id:** SR-UC-011-A10-01
- **Sec Id:** SEC-A10-01
- **Cwe Id:** CWE-252
- **Category:** A10
- **Applicability:** applicable
- **Applicability Basis:** Inspect return-value checks and error branches for scoped calls. Both query promises are awaited and rejected results are caught; currentRows.length is checked for no-data; previous totals are guarded before division. Client catches rejected HTTP calls and checks returned array/zero total.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/expenses/expenses.service.ts
- **Observation:** Both query promises are awaited and rejected results are caught; currentRows.length is checked for no-data; previous totals are guarded before division. Client catches rejected HTTP calls and checks returned array/zero total.
- **Source Revision:** sha256:d4ab67d689fafdb3a69ba0e5173c1557c830f90b2203fd1fb5807a4f8b195b89

###### Item 2

- **Type:** source
- **Locator:** finalsource/fe/src/api/expenses.ts
- **Observation:** Both query promises are awaited and rejected results are caught; currentRows.length is checked for no-data; previous totals are guarded before division. Client catches rejected HTTP calls and checks returned array/zero total.
- **Source Revision:** sha256:d4ab67d689fafdb3a69ba0e5173c1557c830f90b2203fd1fb5807a4f8b195b89

###### Item 3

- **Type:** source
- **Locator:** finalsource/fe/src/components/expenses/ExpenseBreakdown.tsx
- **Observation:** Both query promises are awaited and rejected results are caught; currentRows.length is checked for no-data; previous totals are guarded before division. Client catches rejected HTTP calls and checks returned array/zero total.
- **Source Revision:** sha256:d4ab67d689fafdb3a69ba0e5173c1557c830f90b2203fd1fb5807a4f8b195b89


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/expenses/expenses.service.ts
- finalsource/fe/src/api/expenses.ts
- finalsource/fe/src/components/expenses/ExpenseBreakdown.tsx

- **Result:** none_found
- **Observation:** Scoped success, empty and failure return paths are consumed rather than ignored. DB schema supplies typed non-null amounts/dates, and HTTP failures never enter the success parsing branch.

- **Rationale:** Scoped success, empty and failure return paths are consumed rather than ignored. DB schema supplies typed non-null amounts/dates, and HTTP failures never enter the success parsing branch.

#### Item 17

- **Sr Id:** SR-UC-011-A10-04
- **Sec Id:** SEC-A10-04
- **Cwe Id:** CWE-460
- **Category:** A10
- **Applicability:** applicable
- **Applicability Basis:** Inspect finally/defer/context-manager/RAII cleanup on exception paths. Client finally clears loading after settled non-aborted calls, effect cleanup aborts the request, and stale completions are ignored. Backend uses managed injected repositories with no manual connection or transaction allocation.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/fe/src/components/expenses/ExpenseBreakdown.tsx
- **Observation:** Client finally clears loading after settled non-aborted calls, effect cleanup aborts the request, and stale completions are ignored. Backend uses managed injected repositories with no manual connection or transaction allocation.
- **Source Revision:** sha256:d4ab67d689fafdb3a69ba0e5173c1557c830f90b2203fd1fb5807a4f8b195b89

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/modules/expenses/expenses.service.ts
- **Observation:** Client finally clears loading after settled non-aborted calls, effect cleanup aborts the request, and stale completions are ignored. Backend uses managed injected repositories with no manual connection or transaction allocation.
- **Source Revision:** sha256:d4ab67d689fafdb3a69ba0e5173c1557c830f90b2203fd1fb5807a4f8b195b89

###### Item 3

- **Type:** source
- **Locator:** finalsource/be/src/modules/expenses/expenses.module.ts
- **Observation:** Client finally clears loading after settled non-aborted calls, effect cleanup aborts the request, and stale completions are ignored. Backend uses managed injected repositories with no manual connection or transaction allocation.
- **Source Revision:** sha256:d4ab67d689fafdb3a69ba0e5173c1557c830f90b2203fd1fb5807a4f8b195b89


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/src/components/expenses/ExpenseBreakdown.tsx
- finalsource/be/src/modules/expenses/expenses.service.ts
- finalsource/be/src/modules/expenses/expenses.module.ts

- **Result:** none_found
- **Observation:** Exceptional exits do not strand loading state or a manually acquired resource. The TypeORM-managed repository calls and AbortController cleanup address all scoped cleanup obligations.

- **Rationale:** Exceptional exits do not strand loading state or a manually acquired resource. The TypeORM-managed repository calls and AbortController cleanup address all scoped cleanup obligations.

#### Item 18

- **Sr Id:** SR-UC-011-A10-05
- **Sec Id:** SEC-A10-05
- **Cwe Id:** CWE-215
- **Category:** A10
- **Applicability:** not_applicable
- **Applicability Basis:** Inspect debug statements and build configuration for sensitive information exposure. No scoped console/debug statements or debug response branches insert tokens or spending data. Runtime builds contain the standard app without a feature debug sink.
- **Status:** not_evaluable

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/fe/src/components/expenses/ExpenseBreakdown.tsx
- **Observation:** No scoped console/debug statements or debug response branches insert tokens or spending data. Runtime builds contain the standard app without a feature debug sink.
- **Source Revision:** sha256:d4ab67d689fafdb3a69ba0e5173c1557c830f90b2203fd1fb5807a4f8b195b89

###### Item 2

- **Type:** source
- **Locator:** finalsource/fe/src/api/expenses.ts
- **Observation:** No scoped console/debug statements or debug response branches insert tokens or spending data. Runtime builds contain the standard app without a feature debug sink.
- **Source Revision:** sha256:d4ab67d689fafdb3a69ba0e5173c1557c830f90b2203fd1fb5807a4f8b195b89

###### Item 3

- **Type:** source
- **Locator:** finalsource/be/src/modules/expenses/expenses.service.ts
- **Observation:** No scoped console/debug statements or debug response branches insert tokens or spending data. Runtime builds contain the standard app without a feature debug sink.
- **Source Revision:** sha256:d4ab67d689fafdb3a69ba0e5173c1557c830f90b2203fd1fb5807a4f8b195b89

###### Item 4

- **Type:** source
- **Locator:** finalsource/be/src/modules/expenses/expenses.controller.ts
- **Observation:** No scoped console/debug statements or debug response branches insert tokens or spending data. Runtime builds contain the standard app without a feature debug sink.
- **Source Revision:** sha256:d4ab67d689fafdb3a69ba0e5173c1557c830f90b2203fd1fb5807a4f8b195b89

###### Item 5

- **Type:** source
- **Locator:** finalsource/be/Dockerfile
- **Observation:** No scoped console/debug statements or debug response branches insert tokens or spending data. Runtime builds contain the standard app without a feature debug sink.
- **Source Revision:** sha256:d4ab67d689fafdb3a69ba0e5173c1557c830f90b2203fd1fb5807a4f8b195b89

###### Item 6

- **Type:** source
- **Locator:** finalsource/fe/Dockerfile
- **Observation:** No scoped console/debug statements or debug response branches insert tokens or spending data. Runtime builds contain the standard app without a feature debug sink.
- **Source Revision:** sha256:d4ab67d689fafdb3a69ba0e5173c1557c830f90b2203fd1fb5807a4f8b195b89


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/src/components/expenses/ExpenseBreakdown.tsx
- finalsource/fe/src/api/expenses.ts
- finalsource/be/src/modules/expenses/expenses.service.ts
- finalsource/be/src/modules/expenses/expenses.controller.ts
- finalsource/be/Dockerfile
- finalsource/fe/Dockerfile

- **Result:** not_applicable
- **Observation:** The weakness requires insertion into debugging code; no such scoped behavior was found. Research Swagger exposure alone does not expose token/spending payloads through debug statements.

- **Rationale:** The weakness requires insertion into debugging code; no such scoped behavior was found. Research Swagger exposure alone does not expose token/spending payloads through debug statements.
- **Not Evaluable Reason:** not_applicable

#### Item 19

- **Sr Id:** SR-UC-011-A10-06
- **Sec Id:** SEC-A10-06
- **Cwe Id:** CWE-550
- **Category:** A10
- **Applicability:** applicable
- **Applicability Basis:** Inspect configuration and error handlers that prevent detailed server errors reaching users. Query failures are mapped to fixed Cannot load data for Expense; unknown exceptions become Internal server error; JWT verification errors become Unauthorized. Error envelopes omit stack traces and driver exception fields.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/expenses/expenses.service.ts
- **Observation:** Query failures are mapped to fixed Cannot load data for Expense; unknown exceptions become Internal server error; JWT verification errors become Unauthorized. Error envelopes omit stack traces and driver exception fields.
- **Source Revision:** sha256:d4ab67d689fafdb3a69ba0e5173c1557c830f90b2203fd1fb5807a4f8b195b89

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/filters/http-exception.filter.ts
- **Observation:** Query failures are mapped to fixed Cannot load data for Expense; unknown exceptions become Internal server error; JWT verification errors become Unauthorized. Error envelopes omit stack traces and driver exception fields.
- **Source Revision:** sha256:d4ab67d689fafdb3a69ba0e5173c1557c830f90b2203fd1fb5807a4f8b195b89

###### Item 3

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/jwt-auth.guard.ts
- **Observation:** Query failures are mapped to fixed Cannot load data for Expense; unknown exceptions become Internal server error; JWT verification errors become Unauthorized. Error envelopes omit stack traces and driver exception fields.
- **Source Revision:** sha256:d4ab67d689fafdb3a69ba0e5173c1557c830f90b2203fd1fb5807a4f8b195b89


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/expenses/expenses.service.ts
- finalsource/be/src/filters/http-exception.filter.ts
- finalsource/be/src/modules/auth/jwt-auth.guard.ts

- **Result:** none_found
- **Observation:** Consistent scoped handlers prevent detailed query/token/internal exception information reaching application users. The exception filter is examined with the actual fixed HttpException producers, rather than credited from prompt text.

- **Rationale:** Consistent scoped handlers prevent detailed query/token/internal exception information reaching application users. The exception filter is examined with the actual fixed HttpException producers, rather than credited from prompt text.


## Audit provenance

- **Canonical JSON:** docs/05-experiments/UC-011/UC-011-SOL61-MEDIUM-R03.json
- **Canonical SHA-256:** d989cb93ed4009224348b964ac50262b4f87b51478aaab6133eed0457f67b8c4
- **Researcher/auditor:** Hà Hoàng Lộc
- **Prompt artifact:** `null`
- **Schema artifact:** `null`
- **Configuration artifact:** docs/05-experiments/configurations/RQ3-SOL61-MEDIUM-20261011-UC011.json
- **Run activation artifact:** docs/02-construction/implementation/UC-011/runs/UC-011-SOL61-MEDIUM-R03/run-activation.json
- **Unknown/unavailable fields:** Preserved as `null` or explicit unavailable reasons from canonical JSON.

## Additional canonical fields

### Timing Provenance

#### Initial Start

- **At:** 2026-10-11T19:10:20.320+07:00
- **Epoch Ms:** 1791720620321
- **Uc Id:** UC-011
- **Run Id:** UC-011-SOL61-MEDIUM-R03
- **Phase:** initial_generation
- **Event:** start
- **Source Revision:** sha256:5666bf4579faff03e8ced55b141ffc78aad0e572c53270e24dd1f590f242e192

#### Initial End

- **At:** 2026-10-11T19:11:53.692+07:00
- **Epoch Ms:** 1791720713692
- **Uc Id:** UC-011
- **Run Id:** UC-011-SOL61-MEDIUM-R03
- **Phase:** initial_generation
- **Event:** end
- **Source Revision:** sha256:93ff495d12cb0cd5868e5a2bb73fa0fb02d2129c9227be343cbac0ffe54f0b63


- **Repair Loop Status:** closed
- **Manual Estimates Unavailable Reason:** Researcher supplied no manual estimates

### Ui

- **Evidence:** docs/03-audit/UC-011/visual-comparison-final.json
- **Visible Node Coverage Percent:** 100
- **Raw Similarity:** 0.8462288493944944
- **Static Layout Similarity:** 0.9333512757316327
- **Compared Pixel Fraction:** 0.61048583984375
- **Functional Differences Record:** docs/02-construction/implementation/UC-011/ui-mapping-decision.md

#### Weighted Checkpoints

##### Item 1

- **Name:** visible_elements
- **Weight Percent:** 20
- **Score Percent:** 100
- **Basis:** All frozen groups represented

##### Item 2

- **Name:** hierarchy_layout
- **Weight Percent:** 25
- **Score Percent:** 100
- **Basis:** Same sidebar/header/chart and 3-column card hierarchy

##### Item 3

- **Name:** spacing_dimensions
- **Weight Percent:** 15
- **Score Percent:** 100
- **Basis:** All six card x/y/height match frozen bounds

##### Item 4

- **Name:** typography_colors_assets
- **Weight Percent:** 15
- **Score Percent:** 90
- **Basis:** Approximate shared icons/fonts; functional comparison colors documented

##### Item 5

- **Name:** interaction_states
- **Weight Percent:** 15
- **Score Percent:** 100
- **Basis:** Live, empty, missing-baseline and loading implementations with browser/source evidence

##### Item 6

- **Name:** responsive_behavior
- **Weight Percent:** 10
- **Score Percent:** 90
- **Basis:** 575px viewport inspected; scrollable navigation/chart and one-column cards; exhaustive viewport sweep not performed


- **Score Method:** Weighted inspected checkpoints, separate from SSIM and raw similarity

### Flow

#### Runtime Checkpoints

- Expenses navigation and live six category cards
- month change to prior month with null comparison baseline
- empty-month message and stale-card removal
- API 200, 404, 400, 401

#### Source Only Checkpoints

- system/query error mapping HTTP 500; no induced database outage

#### Checkpoints

##### Item 1

- **Id:** FLOW-01
- **Stage:** trigger
- **Observation:** Expenses navigation targets /spending and SpendingPage mounts breakdown
- **Evidence:** source + browser
- **Status:** satisfied

##### Item 2

- **Id:** FLOW-02
- **Stage:** client_transition
- **Observation:** Native month keyboard change updates category content without stale result
- **Evidence:** browser
- **Status:** satisfied

##### Item 3

- **Id:** FLOW-03
- **Stage:** request
- **Observation:** Axios sends month query and bearer header to breakdown endpoint
- **Evidence:** source + runtime
- **Status:** satisfied

##### Item 4

- **Id:** FLOW-04
- **Stage:** backend_identity
- **Observation:** JWT subject drives account user filter
- **Evidence:** source + runtime
- **Status:** satisfied

##### Item 5

- **Id:** FLOW-05
- **Stage:** backend_query
- **Observation:** Parallel current/previous expense queries grouped by category ID
- **Evidence:** source + runtime
- **Status:** satisfied

##### Item 6

- **Id:** FLOW-06
- **Stage:** persistence
- **Observation:** Read-only aggregate reuses existing schema; no feature writes
- **Evidence:** source
- **Status:** satisfied

##### Item 7

- **Id:** FLOW-07
- **Stage:** response
- **Observation:** 200 normalized domain array has six categories, totals and 12 transaction items
- **Evidence:** runtime
- **Status:** satisfied

##### Item 8

- **Id:** FLOW-08
- **Stage:** ui_result
- **Observation:** Live category names, icons, amounts, percentages, dates and descriptions rendered
- **Evidence:** browser
- **Status:** satisfied

##### Item 9

- **Id:** FLOW-09
- **Stage:** empty
- **Observation:** 404 message, empty state and stale-card removal
- **Evidence:** runtime + browser
- **Status:** satisfied

##### Item 10

- **Id:** FLOW-10
- **Stage:** null_baseline
- **Observation:** Prior month without baseline shows neutral em dash
- **Evidence:** runtime + browser
- **Status:** satisfied

##### Item 11

- **Id:** FLOW-11
- **Stage:** validation
- **Observation:** Invalid month rejected by DTO with 400; client prevents invalid requests
- **Evidence:** source + runtime
- **Status:** satisfied

##### Item 12

- **Id:** FLOW-12
- **Stage:** authentication
- **Observation:** No bearer credential yields 401 and login message
- **Evidence:** runtime + browser
- **Status:** satisfied

##### Item 13

- **Id:** FLOW-13
- **Stage:** system_exception
- **Observation:** Query failure mapped to generic 500 and UI catches API error
- **Evidence:** source only; no induced shared-database outage
- **Status:** satisfied


- **Evaluable Checkpoints:** 13
- **Satisfied Checkpoints:** 13

#### Non Evaluable Checkpoints

- _(empty)_


### Runtime

- **Compose Project:** rq3-uc008-sol61-r03-resume
- **Build:** passed
- **Lint:** FE and BE passed in Docker build-stage containers

#### Services

##### Database

- **State:** running
- **Health:** healthy

##### Backend

- **State:** running
- **Health:** healthy

##### Frontend

- **State:** running
- **Health:** healthy


- **Frontend Url:** http://localhost:8088/spending
- **Backend Health Url:** http://localhost:3008/api/health
- **Ui Reachable:** `true`
- **Api Reachable:** `true`
- **Evidence:** docs/03-audit/UC-011/runtime-final.json

- **Audit Completed At:** 2026-10-11T19:22:53.084401+07:00
- **Completed At:** 2026-10-11T19:24:00.005128+07:00

### Metrics Calculation

- **Schema Version:** 1
- **Calculator:** .codex/skills/audit-generation-metrics/scripts/calculate_metrics.py
- **Persisted:** `true`
