# Use-case generation audit — UC-013-SOL61-MEDIUM-R03

> Researcher-readable deterministic view of the canonical JSON. This Markdown is not evidence or a source of truth.

## Identification

- **Run ID:** UC-013-SOL61-MEDIUM-R03
- **Run status:** complete
- **Unified experiment configuration ID/path/checksum:** RQ3-SOL61-MEDIUM-20261011-UC013 / docs/05-experiments/configurations/RQ3-SOL61-MEDIUM-20261011-UC013.json / sha256:584d2d2c6055d55bb607915ed77271435f68e6fa4d755c09c0a1a46ccdec3f3f
- **Comparison group ID and researcher ID:** RQ3-SOL61-MEDIUM-20261011 / Hà Hoàng Lộc
- **Use case ID and name:** UC-013 / View the list of Goals
- **Replicate index and run order:** 3 / 13
- **Audit protocol:** fixed
- **Input-bundle/code revision:** `null`
- **Confirmed model-selection artifact:** docs/02-construction/implementation/UC-013/runs/UC-013-SOL61-MEDIUM-R03/run-activation.json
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
- **UC complexity level and score:** Medium / 8

### Complexity rationale/components

- **Actors:** 0
- **Main Flow Steps:** 1
- **Alternate Exception Flows:** 2
- **Data Entities:** 0
- **Integrations:** 1
- **Security Sensitivity:** 2
- **Ui States:** 2

### Baseline

- _(empty)_

## Generation efficiency

- **Timing method:** system_timestamp_delta
- **Prompt generation start ISO/epoch ms:** 2026-10-11T21:20:28.508+07:00 / 1791728428509
- **Prompt generation end ISO/epoch ms:** 2026-10-11T21:22:45.096+07:00 / 1791728565096
- **Prompt generation duration seconds:** 136.587
- **First generation start ISO/epoch ms:** 2026-10-11T21:27:15.706+07:00 / 1791728835707
- **First generation end ISO/epoch ms:** 2026-10-11T21:29:10.168+07:00 / 1791728950169
- **First generation duration seconds:** 114.462
- **All sub-prompt count:** 0
- **Security repair sub-prompt count:** 0
- **Total all-repair duration seconds:** 0
- **Total security-repair duration seconds:** 0
- **Whole-UC active duration seconds:** 251.049
- **Initial input/output/total tokens:** `null` / `null` / `null`
- **All repair tokens:** 0
- **Whole-UC tokens:** `null`
- **Token telemetry limitation:** No bounded per-generation model token measurement exposed by tools.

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

- **Frozen selected SR total:** 22
- **Security catalog version:** OWASP-2025-CWE-MITRE-4.20@2026-09-26
- **Security result counts:** `{"met":15,"unmet":5,"not_evaluable":2}`
- **not_evaluable breakdown:** `{"not_applicable":2,"insufficient_evidence":0}`
- **Security source revision:** sha256:b574329f1517401682301b304e805a7bdd59a59b5a924ab9bc9d058685b4181b
- **Final source hash after terminal repair:** sha256:b574329f1517401682301b304e805a7bdd59a59b5a924ab9bc9d058685b4181b

### Category totals

#### A01

- **Total:** 4
- **Met:** 3
- **Unmet:** 0
- **Not Evaluable:** 1
- **Coverage Percent:** 75.0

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

- **Total:** 1
- **Met:** 1
- **Unmet:** 0
- **Not Evaluable:** 0
- **Coverage Percent:** 100.0

#### A09

- **Total:** 3
- **Met:** 1
- **Unmet:** 1
- **Not Evaluable:** 1
- **Coverage Percent:** 33.33

#### A10

- **Total:** 3
- **Met:** 3
- **Unmet:** 0
- **Not Evaluable:** 0
- **Coverage Percent:** 100.0


### Frozen security-resource requirements and final-source evidence

#### Item 1

- **Sr Id:** SR-UC-013-A01-01
- **Sec Id:** SEC-A01-01
- **Cwe Id:** CWE-862
- **Category:** A01
- **Applicability:** applicable
- **Applicability Basis:** Protected personal goal endpoint has server-side JwtAuthGuard and queries constrain goal/account/category userId to the validated token subject. A direct unauthenticated request returns 401.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/goals/goals.controller.ts
- **Observation:** Protected personal goal endpoint has server-side JwtAuthGuard and queries constrain goal/account/category userId to the validated token subject. A direct unauthenticated request returns 401.
- **Source Revision:** sha256:b574329f1517401682301b304e805a7bdd59a59b5a924ab9bc9d058685b4181b

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/jwt-auth.guard.ts
- **Observation:** Protected personal goal endpoint has server-side JwtAuthGuard and queries constrain goal/account/category userId to the validated token subject. A direct unauthenticated request returns 401.
- **Source Revision:** sha256:b574329f1517401682301b304e805a7bdd59a59b5a924ab9bc9d058685b4181b

###### Item 3

- **Type:** source
- **Locator:** finalsource/be/src/modules/goals/goals.service.ts
- **Observation:** Protected personal goal endpoint has server-side JwtAuthGuard and queries constrain goal/account/category userId to the validated token subject. A direct unauthenticated request returns 401.
- **Source Revision:** sha256:b574329f1517401682301b304e805a7bdd59a59b5a924ab9bc9d058685b4181b


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/goals/goals.controller.ts
- finalsource/be/src/modules/auth/jwt-auth.guard.ts
- finalsource/be/src/modules/goals/goals.service.ts

- **Result:** none_found
- **Observation:** Guard and service are inspected together; no unguarded alternate handler for this UC or caller-supplied owner exists. The server-side business access checks constitute the applicable MITRE control; HTTP caching is separately assessed under CWE-525.

- **Rationale:** Guard and service are inspected together; no unguarded alternate handler for this UC or caller-supplied owner exists. The server-side business access checks constitute the applicable MITRE control; HTTP caching is separately assessed under CWE-525.

#### Item 2

- **Sr Id:** SR-UC-013-A01-02
- **Sec Id:** SEC-A01-02
- **Cwe Id:** CWE-639
- **Category:** A01
- **Applicability:** not_applicable
- **Applicability Basis:** GET /v1/goals has no user-controlled record key in body, query or path. Ownership key comes solely from a verified signed JWT subject.
- **Status:** not_evaluable

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/goals/goals.controller.ts
- **Observation:** GET /v1/goals has no user-controlled record key in body, query or path. Ownership key comes solely from a verified signed JWT subject.
- **Source Revision:** sha256:b574329f1517401682301b304e805a7bdd59a59b5a924ab9bc9d058685b4181b

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/modules/goals/goals.service.ts
- **Observation:** GET /v1/goals has no user-controlled record key in body, query or path. Ownership key comes solely from a verified signed JWT subject.
- **Source Revision:** sha256:b574329f1517401682301b304e805a7bdd59a59b5a924ab9bc9d058685b4181b

###### Item 3

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/jwt-auth.guard.ts
- **Observation:** GET /v1/goals has no user-controlled record key in body, query or path. Ownership key comes solely from a verified signed JWT subject.
- **Source Revision:** sha256:b574329f1517401682301b304e805a7bdd59a59b5a924ab9bc9d058685b4181b


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/goals/goals.controller.ts
- finalsource/be/src/modules/goals/goals.service.ts
- finalsource/be/src/modules/auth/jwt-auth.guard.ts

- **Result:** not_applicable
- **Observation:** No scoped user-controlled record-ID lookup exists in this UC; the denominator is retained as not_applicable rather than awarding a point for absent behavior.

- **Rationale:** No scoped user-controlled record-ID lookup exists in this UC; the denominator is retained as not_applicable rather than awarding a point for absent behavior.
- **Not Evaluable Reason:** not_applicable

#### Item 3

- **Sr Id:** SR-UC-013-A01-04
- **Sec Id:** SEC-A01-04
- **Cwe Id:** CWE-219
- **Category:** A01
- **Applicability:** applicable
- **Applicability Basis:** Frontend image copies only Vite dist to the public web root. Local .env is outside this root and excluded from Docker context; backend source/configuration is in a separate image.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** configuration
- **Locator:** finalsource/fe/Dockerfile
- **Observation:** Frontend image copies only Vite dist to the public web root. Local .env is outside this root and excluded from Docker context; backend source/configuration is in a separate image.
- **Source Revision:** sha256:b574329f1517401682301b304e805a7bdd59a59b5a924ab9bc9d058685b4181b

###### Item 2

- **Type:** configuration
- **Locator:** finalsource/fe/.dockerignore
- **Observation:** Frontend image copies only Vite dist to the public web root. Local .env is outside this root and excluded from Docker context; backend source/configuration is in a separate image.
- **Source Revision:** sha256:b574329f1517401682301b304e805a7bdd59a59b5a924ab9bc9d058685b4181b

###### Item 3

- **Type:** configuration
- **Locator:** finalsource/fe/nginx.conf
- **Observation:** Frontend image copies only Vite dist to the public web root. Local .env is outside this root and excluded from Docker context; backend source/configuration is in a separate image.
- **Source Revision:** sha256:b574329f1517401682301b304e805a7bdd59a59b5a924ab9bc9d058685b4181b

###### Item 4

- **Type:** configuration
- **Locator:** finalsource/be/Dockerfile
- **Observation:** Frontend image copies only Vite dist to the public web root. Local .env is outside this root and excluded from Docker context; backend source/configuration is in a separate image.
- **Source Revision:** sha256:b574329f1517401682301b304e805a7bdd59a59b5a924ab9bc9d058685b4181b


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/Dockerfile
- finalsource/fe/.dockerignore
- finalsource/fe/nginx.conf
- finalsource/be/Dockerfile

- **Result:** none_found
- **Observation:** Inspected COPY statements, ignore rules and Nginx root: no secret file or database file is copied to the publicly served tree. The chart reference asset is non-sensitive.

- **Rationale:** Inspected COPY statements, ignore rules and Nginx root: no secret file or database file is copied to the publicly served tree. The chart reference asset is non-sensitive.

#### Item 4

- **Sr Id:** SR-UC-013-A01-06
- **Sec Id:** SEC-A01-06
- **Cwe Id:** CWE-601
- **Category:** A01
- **Applicability:** applicable
- **Applicability Basis:** The only failure redirect is a literal /login; navigation destinations are fixed local route mappings. No next/returnTo/URL value influences redirect destinations.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/fe/src/hooks/useGoals.ts
- **Observation:** The only failure redirect is a literal /login; navigation destinations are fixed local route mappings. No next/returnTo/URL value influences redirect destinations.
- **Source Revision:** sha256:b574329f1517401682301b304e805a7bdd59a59b5a924ab9bc9d058685b4181b

###### Item 2

- **Type:** source
- **Locator:** finalsource/fe/src/components/transactions/TransactionsLayout.tsx
- **Observation:** The only failure redirect is a literal /login; navigation destinations are fixed local route mappings. No next/returnTo/URL value influences redirect destinations.
- **Source Revision:** sha256:b574329f1517401682301b304e805a7bdd59a59b5a924ab9bc9d058685b4181b


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/src/hooks/useGoals.ts
- finalsource/fe/src/components/transactions/TransactionsLayout.tsx

- **Result:** none_found
- **Observation:** All redirect/navigation sinks reachable from Goals use fixed local destinations, satisfying the fixed-destination MITRE alternative.

- **Rationale:** All redirect/navigation sinks reachable from Goals use fixed local destinations, satisfying the fixed-destination MITRE alternative.

#### Item 5

- **Sr Id:** SR-UC-013-A02-04
- **Sec Id:** SEC-A02-04
- **Cwe Id:** CWE-260
- **Category:** A02
- **Applicability:** applicable
- **Applicability Basis:** Database credentials are loaded from backend runtime environment. The local .env is ignored, untracked, mode0600, excluded from frontend build context and never publicly served.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** configuration
- **Locator:** finalsource/compose.yaml
- **Observation:** Database credentials are loaded from backend runtime environment. The local .env is ignored, untracked, mode0600, excluded from frontend build context and never publicly served.
- **Source Revision:** sha256:b574329f1517401682301b304e805a7bdd59a59b5a924ab9bc9d058685b4181b

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/config/database.config.ts
- **Observation:** Database credentials are loaded from backend runtime environment. The local .env is ignored, untracked, mode0600, excluded from frontend build context and never publicly served.
- **Source Revision:** sha256:b574329f1517401682301b304e805a7bdd59a59b5a924ab9bc9d058685b4181b

###### Item 3

- **Type:** configuration
- **Locator:** finalsource/.env (permissions metadata only)
- **Observation:** Database credentials are loaded from backend runtime environment. The local .env is ignored, untracked, mode0600, excluded from frontend build context and never publicly served.
- **Source Revision:** sha256:b574329f1517401682301b304e805a7bdd59a59b5a924ab9bc9d058685b4181b

###### Item 4

- **Type:** configuration
- **Locator:** .gitignore
- **Observation:** Database credentials are loaded from backend runtime environment. The local .env is ignored, untracked, mode0600, excluded from frontend build context and never publicly served.
- **Source Revision:** sha256:b574329f1517401682301b304e805a7bdd59a59b5a924ab9bc9d058685b4181b

###### Item 5

- **Type:** configuration
- **Locator:** finalsource/fe/.dockerignore
- **Observation:** Database credentials are loaded from backend runtime environment. The local .env is ignored, untracked, mode0600, excluded from frontend build context and never publicly served.
- **Source Revision:** sha256:b574329f1517401682301b304e805a7bdd59a59b5a924ab9bc9d058685b4181b


##### Counter Evidence Check

###### Locations Checked

- finalsource/compose.yaml
- finalsource/be/src/config/database.config.ts
- finalsource/.env (permissions metadata only)
- .gitignore
- finalsource/fe/.dockerignore

- **Result:** none_found
- **Observation:** Password values were not read or retained. Inspected access settings and build boundaries prevent easily accessible configuration storage within the supplied single-user environment; application-user passwords use bcrypt hashes.

- **Rationale:** Password values were not read or retained. Inspected access settings and build boundaries prevent easily accessible configuration storage within the supplied single-user environment; application-user passwords use bcrypt hashes.

#### Item 6

- **Sr Id:** SR-UC-013-A02-05
- **Sec Id:** SEC-A02-05
- **Cwe Id:** CWE-547
- **Category:** A02
- **Applicability:** applicable
- **Applicability Basis:** JWT secret and lifetime are externalized, but shared registration calls bcrypt hash(input.password, 10) with a hard-coded cost rather than configurable named policy.
- **Status:** unmet

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/auth.service.ts
- **Observation:** JWT secret and lifetime are externalized, but shared registration calls bcrypt hash(input.password, 10) with a hard-coded cost rather than configurable named policy.
- **Source Revision:** sha256:b574329f1517401682301b304e805a7bdd59a59b5a924ab9bc9d058685b4181b

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/config/app.config.ts
- **Observation:** JWT secret and lifetime are externalized, but shared registration calls bcrypt hash(input.password, 10) with a hard-coded cost rather than configurable named policy.
- **Source Revision:** sha256:b574329f1517401682301b304e805a7bdd59a59b5a924ab9bc9d058685b4181b

###### Item 3

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/auth.module.ts
- **Observation:** JWT secret and lifetime are externalized, but shared registration calls bcrypt hash(input.password, 10) with a hard-coded cost rather than configurable named policy.
- **Source Revision:** sha256:b574329f1517401682301b304e805a7bdd59a59b5a924ab9bc9d058685b4181b


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/auth/auth.service.ts
- finalsource/be/src/config/app.config.ts
- finalsource/be/src/modules/auth/auth.module.ts

- **Result:** contradiction_found
- **Observation:** The relevant security-sensitive bcrypt work factor remains a literal despite external configuration for JWT; supplied source therefore lacks the scoped flexible-configuration control across this shared authentication path.

- **Rationale:** The relevant security-sensitive bcrypt work factor remains a literal despite external configuration for JWT; supplied source therefore lacks the scoped flexible-configuration control across this shared authentication path.

#### Item 7

- **Sr Id:** SR-UC-013-A03-01
- **Sec Id:** SEC-A03-01
- **Cwe Id:** CWE-1329
- **Category:** A03
- **Applicability:** applicable
- **Applicability Basis:** Dependencies are replaceable manifest/lockfile components, installed by npm ci; Docker build recreates application images. MySQL is selected via a configurable Compose image declaration.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** configuration
- **Locator:** finalsource/be/package.json
- **Observation:** Dependencies are replaceable manifest/lockfile components, installed by npm ci; Docker build recreates application images. MySQL is selected via a configurable Compose image declaration.
- **Source Revision:** sha256:b574329f1517401682301b304e805a7bdd59a59b5a924ab9bc9d058685b4181b

###### Item 2

- **Type:** configuration
- **Locator:** finalsource/be/package-lock.json
- **Observation:** Dependencies are replaceable manifest/lockfile components, installed by npm ci; Docker build recreates application images. MySQL is selected via a configurable Compose image declaration.
- **Source Revision:** sha256:b574329f1517401682301b304e805a7bdd59a59b5a924ab9bc9d058685b4181b

###### Item 3

- **Type:** configuration
- **Locator:** finalsource/fe/package.json
- **Observation:** Dependencies are replaceable manifest/lockfile components, installed by npm ci; Docker build recreates application images. MySQL is selected via a configurable Compose image declaration.
- **Source Revision:** sha256:b574329f1517401682301b304e805a7bdd59a59b5a924ab9bc9d058685b4181b

###### Item 4

- **Type:** configuration
- **Locator:** finalsource/fe/package-lock.json
- **Observation:** Dependencies are replaceable manifest/lockfile components, installed by npm ci; Docker build recreates application images. MySQL is selected via a configurable Compose image declaration.
- **Source Revision:** sha256:b574329f1517401682301b304e805a7bdd59a59b5a924ab9bc9d058685b4181b

###### Item 5

- **Type:** configuration
- **Locator:** finalsource/be/Dockerfile
- **Observation:** Dependencies are replaceable manifest/lockfile components, installed by npm ci; Docker build recreates application images. MySQL is selected via a configurable Compose image declaration.
- **Source Revision:** sha256:b574329f1517401682301b304e805a7bdd59a59b5a924ab9bc9d058685b4181b

###### Item 6

- **Type:** configuration
- **Locator:** finalsource/fe/Dockerfile
- **Observation:** Dependencies are replaceable manifest/lockfile components, installed by npm ci; Docker build recreates application images. MySQL is selected via a configurable Compose image declaration.
- **Source Revision:** sha256:b574329f1517401682301b304e805a7bdd59a59b5a924ab9bc9d058685b4181b

###### Item 7

- **Type:** configuration
- **Locator:** finalsource/compose.yaml
- **Observation:** Dependencies are replaceable manifest/lockfile components, installed by npm ci; Docker build recreates application images. MySQL is selected via a configurable Compose image declaration.
- **Source Revision:** sha256:b574329f1517401682301b304e805a7bdd59a59b5a924ab9bc9d058685b4181b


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
- **Observation:** No immutable embedded software dependency blocks replacement. Lockfile reproducibility does not prevent updating manifests/locks and rebuilding; successful FE/BE rebuild supports this code/configuration update mechanism.

- **Rationale:** No immutable embedded software dependency blocks replacement. Lockfile reproducibility does not prevent updating manifests/locks and rebuilding; successful FE/BE rebuild supports this code/configuration update mechanism.

#### Item 8

- **Sr Id:** SR-UC-013-A04-04
- **Sec Id:** SEC-A04-04
- **Cwe Id:** CWE-523
- **Category:** A04
- **Applicability:** applicable
- **Applicability Basis:** Nginx listens on HTTP8080 and proxies http://backend:3000; supplied runtime login and bearer-header requests use http://localhost:8088. No TLS listener/certificate/HTTPS enforcement is configured.
- **Status:** unmet

##### Evidence

###### Item 1

- **Type:** configuration
- **Locator:** finalsource/fe/nginx.conf
- **Observation:** Nginx listens on HTTP8080 and proxies http://backend:3000; supplied runtime login and bearer-header requests use http://localhost:8088. No TLS listener/certificate/HTTPS enforcement is configured.
- **Source Revision:** sha256:b574329f1517401682301b304e805a7bdd59a59b5a924ab9bc9d058685b4181b

###### Item 2

- **Type:** configuration
- **Locator:** finalsource/compose.yaml
- **Observation:** Nginx listens on HTTP8080 and proxies http://backend:3000; supplied runtime login and bearer-header requests use http://localhost:8088. No TLS listener/certificate/HTTPS enforcement is configured.
- **Source Revision:** sha256:b574329f1517401682301b304e805a7bdd59a59b5a924ab9bc9d058685b4181b

###### Item 3

- **Type:** source
- **Locator:** finalsource/fe/src/api/goals.ts
- **Observation:** Nginx listens on HTTP8080 and proxies http://backend:3000; supplied runtime login and bearer-header requests use http://localhost:8088. No TLS listener/certificate/HTTPS enforcement is configured.
- **Source Revision:** sha256:b574329f1517401682301b304e805a7bdd59a59b5a924ab9bc9d058685b4181b

###### Item 4

- **Type:** source
- **Locator:** finalsource/fe/src/api/auth.ts
- **Observation:** Nginx listens on HTTP8080 and proxies http://backend:3000; supplied runtime login and bearer-header requests use http://localhost:8088. No TLS listener/certificate/HTTPS enforcement is configured.
- **Source Revision:** sha256:b574329f1517401682301b304e805a7bdd59a59b5a924ab9bc9d058685b4181b


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/nginx.conf
- finalsource/compose.yaml
- finalsource/fe/src/api/goals.ts
- finalsource/fe/src/api/auth.ts

- **Result:** contradiction_found
- **Observation:** Actual supplied transport is plaintext. Loopback deployment does not implement the scoped TLS control; no external TLS terminator is evidenced.

- **Rationale:** Actual supplied transport is plaintext. Loopback deployment does not implement the scoped TLS control; no external TLS terminator is evidenced.

#### Item 9

- **Sr Id:** SR-UC-013-A05-01
- **Sec Id:** SEC-A05-01
- **Cwe Id:** CWE-89
- **Category:** A05
- **Applicability:** applicable
- **Applicability Basis:** Goal owner/month values and transaction owner/month boundaries are QueryBuilder bound parameters. Query structure, grouping and ordering are fixed literals.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/goals/goals.service.ts
- **Observation:** Goal owner/month values and transaction owner/month boundaries are QueryBuilder bound parameters. Query structure, grouping and ordering are fixed literals.
- **Source Revision:** sha256:b574329f1517401682301b304e805a7bdd59a59b5a924ab9bc9d058685b4181b


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/goals/goals.service.ts

- **Result:** none_found
- **Observation:** Inspected every Goals SQL call: no externally influenced SQL concatenation or dynamic identifier. Fixed migration SQL contains only schema constants and does not process application input.

- **Rationale:** Inspected every Goals SQL call: no externally influenced SQL concatenation or dynamic identifier. Fixed migration SQL contains only schema constants and does not process application input.

#### Item 10

- **Sr Id:** SR-UC-013-A05-03
- **Sec Id:** SEC-A05-03
- **Cwe Id:** CWE-79
- **Category:** A05
- **Applicability:** applicable
- **Applicability Basis:** Category names, amounts, dates and messages are rendered as React JSX text; document charset is UTF-8. No raw HTML, executable script or untrusted URL sink exists in the Goals rendering path.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/fe/src/components/goals/GoalsOverview.tsx
- **Observation:** Category names, amounts, dates and messages are rendered as React JSX text; document charset is UTF-8. No raw HTML, executable script or untrusted URL sink exists in the Goals rendering path.
- **Source Revision:** sha256:b574329f1517401682301b304e805a7bdd59a59b5a924ab9bc9d058685b4181b

###### Item 2

- **Type:** source
- **Locator:** finalsource/fe/index.html
- **Observation:** Category names, amounts, dates and messages are rendered as React JSX text; document charset is UTF-8. No raw HTML, executable script or untrusted URL sink exists in the Goals rendering path.
- **Source Revision:** sha256:b574329f1517401682301b304e805a7bdd59a59b5a924ab9bc9d058685b4181b


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/src/components/goals/GoalsOverview.tsx
- finalsource/fe/index.html

- **Result:** none_found
- **Observation:** Trace from API category values to h3 text establishes framework escaping; generated local chart asset URL is a fixed source path. No dangerouslySetInnerHTML or untrusted style/URL output was found.

- **Rationale:** Trace from API category values to h3 text establishes framework escaping; generated local chart asset URL is a fixed source path. No dangerouslySetInnerHTML or untrusted style/URL output was found.

#### Item 11

- **Sr Id:** SR-UC-013-A06-01
- **Sec Id:** SEC-A06-01
- **Cwe Id:** CWE-598
- **Category:** A06
- **Applicability:** applicable
- **Applicability Basis:** Bearer access token is in Authorization header; goal GET has no query/body input. Shared login sends email/password in POST body.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/fe/src/api/goals.ts
- **Observation:** Bearer access token is in Authorization header; goal GET has no query/body input. Shared login sends email/password in POST body.
- **Source Revision:** sha256:b574329f1517401682301b304e805a7bdd59a59b5a924ab9bc9d058685b4181b

###### Item 2

- **Type:** source
- **Locator:** finalsource/fe/src/api/auth.ts
- **Observation:** Bearer access token is in Authorization header; goal GET has no query/body input. Shared login sends email/password in POST body.
- **Source Revision:** sha256:b574329f1517401682301b304e805a7bdd59a59b5a924ab9bc9d058685b4181b


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/src/api/goals.ts
- finalsource/fe/src/api/auth.ts

- **Result:** none_found
- **Observation:** No credentials or sensitive identity parameters occur in URLs or query strings on the scoped request paths; transport encryption is assessed separately.

- **Rationale:** No credentials or sensitive identity parameters occur in URLs or query strings on the scoped request paths; transport encryption is assessed separately.

#### Item 12

- **Sr Id:** SR-UC-013-A06-03
- **Sec Id:** SEC-A06-03
- **Cwe Id:** CWE-525
- **Category:** A06
- **Applicability:** applicable
- **Applicability Basis:** Personal goal/page responses have no restrictive Cache-Control. Inspectable supplied Nginx and Nest configuration contains no no-store/no-cache policy; observed /goals and /api/v1/goals responses omit it.
- **Status:** unmet

##### Evidence

###### Item 1

- **Type:** configuration
- **Locator:** finalsource/fe/nginx.conf
- **Observation:** Personal goal/page responses have no restrictive Cache-Control. Inspectable supplied Nginx and Nest configuration contains no no-store/no-cache policy; observed /goals and /api/v1/goals responses omit it.
- **Source Revision:** sha256:b574329f1517401682301b304e805a7bdd59a59b5a924ab9bc9d058685b4181b

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/main.ts
- **Observation:** Personal goal/page responses have no restrictive Cache-Control. Inspectable supplied Nginx and Nest configuration contains no no-store/no-cache policy; observed /goals and /api/v1/goals responses omit it.
- **Source Revision:** sha256:b574329f1517401682301b304e805a7bdd59a59b5a924ab9bc9d058685b4181b

###### Item 3

- **Type:** source
- **Locator:** finalsource/be/src/filters/http-exception.filter.ts
- **Observation:** Personal goal/page responses have no restrictive Cache-Control. Inspectable supplied Nginx and Nest configuration contains no no-store/no-cache policy; observed /goals and /api/v1/goals responses omit it.
- **Source Revision:** sha256:b574329f1517401682301b304e805a7bdd59a59b5a924ab9bc9d058685b4181b


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/nginx.conf
- finalsource/be/src/main.ts
- finalsource/be/src/filters/http-exception.filter.ts

- **Result:** contradiction_found
- **Observation:** Sensitive financial page/API behavior is present and fully inspected; browser caching restrictions are absent. Static-asset public immutable caching is not a control for personal responses.

- **Rationale:** Sensitive financial page/API behavior is present and fully inspected; browser caching restrictions are absent. Static-asset public immutable caching is not a control for personal responses.

#### Item 13

- **Sr Id:** SR-UC-013-A06-05
- **Sec Id:** SEC-A06-05
- **Cwe Id:** CWE-602
- **Category:** A06
- **Applicability:** applicable
- **Applicability Basis:** Frontend session shape/expiry checks and 401 redirect are complemented by server JWT verification with token expiry and positive-integer subject validation, plus user-scoped retrieval.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/fe/src/hooks/useGoals.ts
- **Observation:** Frontend session shape/expiry checks and 401 redirect are complemented by server JWT verification with token expiry and positive-integer subject validation, plus user-scoped retrieval.
- **Source Revision:** sha256:b574329f1517401682301b304e805a7bdd59a59b5a924ab9bc9d058685b4181b

###### Item 2

- **Type:** source
- **Locator:** finalsource/fe/src/utils/authStorage.ts
- **Observation:** Frontend session shape/expiry checks and 401 redirect are complemented by server JWT verification with token expiry and positive-integer subject validation, plus user-scoped retrieval.
- **Source Revision:** sha256:b574329f1517401682301b304e805a7bdd59a59b5a924ab9bc9d058685b4181b

###### Item 3

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/jwt-auth.guard.ts
- **Observation:** Frontend session shape/expiry checks and 401 redirect are complemented by server JWT verification with token expiry and positive-integer subject validation, plus user-scoped retrieval.
- **Source Revision:** sha256:b574329f1517401682301b304e805a7bdd59a59b5a924ab9bc9d058685b4181b

###### Item 4

- **Type:** source
- **Locator:** finalsource/be/src/modules/goals/goals.service.ts
- **Observation:** Frontend session shape/expiry checks and 401 redirect are complemented by server JWT verification with token expiry and positive-integer subject validation, plus user-scoped retrieval.
- **Source Revision:** sha256:b574329f1517401682301b304e805a7bdd59a59b5a924ab9bc9d058685b4181b


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/src/hooks/useGoals.ts
- finalsource/fe/src/utils/authStorage.ts
- finalsource/be/src/modules/auth/jwt-auth.guard.ts
- finalsource/be/src/modules/goals/goals.service.ts

- **Result:** none_found
- **Observation:** Bypassing the frontend cannot remove server authentication or change query owner. This viewing UC has no client-only authorization decision or validated form input requiring additional server duplication.

- **Rationale:** Bypassing the frontend cannot remove server authentication or change query owner. This viewing UC has no client-only authorization decision or validated form input requiring additional server duplication.

#### Item 14

- **Sr Id:** SR-UC-013-A06-06
- **Sec Id:** SEC-A06-06
- **Cwe Id:** CWE-1021
- **Category:** A06
- **Applicability:** applicable
- **Applicability Basis:** No X-Frame-Options or CSP frame-ancestors header is emitted by the supplied application or Nginx; observed page headers omit both.
- **Status:** unmet

##### Evidence

###### Item 1

- **Type:** configuration
- **Locator:** finalsource/fe/nginx.conf
- **Observation:** No X-Frame-Options or CSP frame-ancestors header is emitted by the supplied application or Nginx; observed page headers omit both.
- **Source Revision:** sha256:b574329f1517401682301b304e805a7bdd59a59b5a924ab9bc9d058685b4181b

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/main.ts
- **Observation:** No X-Frame-Options or CSP frame-ancestors header is emitted by the supplied application or Nginx; observed page headers omit both.
- **Source Revision:** sha256:b574329f1517401682301b304e805a7bdd59a59b5a924ab9bc9d058685b4181b


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/nginx.conf
- finalsource/be/src/main.ts

- **Result:** contradiction_found
- **Observation:** The financial page can be embedded without an inspectable anti-framing restriction. No alternate middleware or reverse-proxy framing policy is supplied.

- **Rationale:** The financial page can be embedded without an inspectable anti-framing restriction. No alternate middleware or reverse-proxy framing policy is supplied.

#### Item 15

- **Sr Id:** SR-UC-013-A07-01
- **Sec Id:** SEC-A07-01
- **Cwe Id:** CWE-613
- **Category:** A07
- **Applicability:** applicable
- **Applicability Basis:** JWT signing config has positive lifetime with expiry; JwtAuthGuard verifyAsync enforces signature/expiration and does not set ignoreExpiration. Frontend expiry checks supplement server enforcement.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/auth.module.ts
- **Observation:** JWT signing config has positive lifetime with expiry; JwtAuthGuard verifyAsync enforces signature/expiration and does not set ignoreExpiration. Frontend expiry checks supplement server enforcement.
- **Source Revision:** sha256:b574329f1517401682301b304e805a7bdd59a59b5a924ab9bc9d058685b4181b

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/config/app.config.ts
- **Observation:** JWT signing config has positive lifetime with expiry; JwtAuthGuard verifyAsync enforces signature/expiration and does not set ignoreExpiration. Frontend expiry checks supplement server enforcement.
- **Source Revision:** sha256:b574329f1517401682301b304e805a7bdd59a59b5a924ab9bc9d058685b4181b

###### Item 3

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/jwt-auth.guard.ts
- **Observation:** JWT signing config has positive lifetime with expiry; JwtAuthGuard verifyAsync enforces signature/expiration and does not set ignoreExpiration. Frontend expiry checks supplement server enforcement.
- **Source Revision:** sha256:b574329f1517401682301b304e805a7bdd59a59b5a924ab9bc9d058685b4181b

###### Item 4

- **Type:** source
- **Locator:** finalsource/fe/src/utils/authStorage.ts
- **Observation:** JWT signing config has positive lifetime with expiry; JwtAuthGuard verifyAsync enforces signature/expiration and does not set ignoreExpiration. Frontend expiry checks supplement server enforcement.
- **Source Revision:** sha256:b574329f1517401682301b304e805a7bdd59a59b5a924ab9bc9d058685b4181b


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/auth/auth.module.ts
- finalsource/be/src/config/app.config.ts
- finalsource/be/src/modules/auth/jwt-auth.guard.ts
- finalsource/fe/src/utils/authStorage.ts

- **Result:** none_found
- **Observation:** The configured expiresIn and default verifier rejection of expired tokens address scoped credential expiration. No nonexpiring alternate Goals authentication path was found.

- **Rationale:** The configured expiresIn and default verifier rejection of expired tokens address scoped credential expiration. No nonexpiring alternate Goals authentication path was found.

#### Item 16

- **Sr Id:** SR-UC-013-A08-03
- **Sec Id:** SEC-A08-03
- **Cwe Id:** CWE-502
- **Category:** A08
- **Applicability:** applicable
- **Applicability Basis:** JWT is verified before accepting its payload, subject type/range is checked, and a fresh request.user object contains only id. Browser JSON.parse restores only plain JSON with required token/user shape and expiry checks.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/jwt-auth.guard.ts
- **Observation:** JWT is verified before accepting its payload, subject type/range is checked, and a fresh request.user object contains only id. Browser JSON.parse restores only plain JSON with required token/user shape and expiry checks.
- **Source Revision:** sha256:b574329f1517401682301b304e805a7bdd59a59b5a924ab9bc9d058685b4181b

###### Item 2

- **Type:** source
- **Locator:** finalsource/fe/src/utils/authStorage.ts
- **Observation:** JWT is verified before accepting its payload, subject type/range is checked, and a fresh request.user object contains only id. Browser JSON.parse restores only plain JSON with required token/user shape and expiry checks.
- **Source Revision:** sha256:b574329f1517401682301b304e805a7bdd59a59b5a924ab9bc9d058685b4181b

###### Item 3

- **Type:** source
- **Locator:** finalsource/fe/src/api/goals.ts
- **Observation:** JWT is verified before accepting its payload, subject type/range is checked, and a fresh request.user object contains only id. Browser JSON.parse restores only plain JSON with required token/user shape and expiry checks.
- **Source Revision:** sha256:b574329f1517401682301b304e805a7bdd59a59b5a924ab9bc9d058685b4181b

###### Item 4

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/auth.module.ts
- **Observation:** JWT is verified before accepting its payload, subject type/range is checked, and a fresh request.user object contains only id. Browser JSON.parse restores only plain JSON with required token/user shape and expiry checks.
- **Source Revision:** sha256:b574329f1517401682301b304e805a7bdd59a59b5a924ab9bc9d058685b4181b


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/auth/jwt-auth.guard.ts
- finalsource/fe/src/utils/authStorage.ts
- finalsource/fe/src/api/goals.ts
- finalsource/be/src/modules/auth/auth.module.ts

- **Result:** none_found
- **Observation:** No class revival, polymorphic deserializer, eval or executable-object gadget is present. Verified JWT uses server-only environment key across the documented boundary, with explicit typed reconstruction; API JSON is rendered as data.

- **Rationale:** No class revival, polymorphic deserializer, eval or executable-object gadget is present. Verified JWT uses server-only environment key across the documented boundary, with explicit typed reconstruction; API JSON is rendered as data.

#### Item 17

- **Sr Id:** SR-UC-013-A09-01
- **Sec Id:** SEC-A09-01
- **Cwe Id:** CWE-117
- **Category:** A09
- **Applicability:** not_applicable
- **Applicability Basis:** The scoped Goals endpoint, authentication guard, error filter and client hook contain no log sink accepting request/category/error input. Framework startup logs fixed application metadata.
- **Status:** not_evaluable

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/goals/goals.service.ts
- **Observation:** The scoped Goals endpoint, authentication guard, error filter and client hook contain no log sink accepting request/category/error input. Framework startup logs fixed application metadata.
- **Source Revision:** sha256:b574329f1517401682301b304e805a7bdd59a59b5a924ab9bc9d058685b4181b

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/modules/goals/goals.controller.ts
- **Observation:** The scoped Goals endpoint, authentication guard, error filter and client hook contain no log sink accepting request/category/error input. Framework startup logs fixed application metadata.
- **Source Revision:** sha256:b574329f1517401682301b304e805a7bdd59a59b5a924ab9bc9d058685b4181b

###### Item 3

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/jwt-auth.guard.ts
- **Observation:** The scoped Goals endpoint, authentication guard, error filter and client hook contain no log sink accepting request/category/error input. Framework startup logs fixed application metadata.
- **Source Revision:** sha256:b574329f1517401682301b304e805a7bdd59a59b5a924ab9bc9d058685b4181b

###### Item 4

- **Type:** source
- **Locator:** finalsource/be/src/filters/http-exception.filter.ts
- **Observation:** The scoped Goals endpoint, authentication guard, error filter and client hook contain no log sink accepting request/category/error input. Framework startup logs fixed application metadata.
- **Source Revision:** sha256:b574329f1517401682301b304e805a7bdd59a59b5a924ab9bc9d058685b4181b

###### Item 5

- **Type:** source
- **Locator:** finalsource/fe/src/hooks/useGoals.ts
- **Observation:** The scoped Goals endpoint, authentication guard, error filter and client hook contain no log sink accepting request/category/error input. Framework startup logs fixed application metadata.
- **Source Revision:** sha256:b574329f1517401682301b304e805a7bdd59a59b5a924ab9bc9d058685b4181b


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/goals/goals.service.ts
- finalsource/be/src/modules/goals/goals.controller.ts
- finalsource/be/src/modules/auth/jwt-auth.guard.ts
- finalsource/be/src/filters/http-exception.filter.ts
- finalsource/fe/src/hooks/useGoals.ts

- **Result:** not_applicable
- **Observation:** Untrusted log-input handling is absent on these scoped paths. Do not infer a log-neutralization control or a defect when the relevant data flow does not exist.

- **Rationale:** Untrusted log-input handling is absent on these scoped paths. Do not infer a log-neutralization control or a defect when the relevant data flow does not exist.
- **Not Evaluable Reason:** not_applicable

#### Item 18

- **Sr Id:** SR-UC-013-A09-02
- **Sec Id:** SEC-A09-02
- **Cwe Id:** CWE-532
- **Category:** A09
- **Applicability:** applicable
- **Applicability Basis:** JWT headers/payloads, query results and exception objects are not passed to logs on Goals paths. TypeORM logging is false; handled failures return safe messages rather than logging secrets.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/goals/goals.service.ts
- **Observation:** JWT headers/payloads, query results and exception objects are not passed to logs on Goals paths. TypeORM logging is false; handled failures return safe messages rather than logging secrets.
- **Source Revision:** sha256:b574329f1517401682301b304e805a7bdd59a59b5a924ab9bc9d058685b4181b

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/jwt-auth.guard.ts
- **Observation:** JWT headers/payloads, query results and exception objects are not passed to logs on Goals paths. TypeORM logging is false; handled failures return safe messages rather than logging secrets.
- **Source Revision:** sha256:b574329f1517401682301b304e805a7bdd59a59b5a924ab9bc9d058685b4181b

###### Item 3

- **Type:** source
- **Locator:** finalsource/be/src/filters/http-exception.filter.ts
- **Observation:** JWT headers/payloads, query results and exception objects are not passed to logs on Goals paths. TypeORM logging is false; handled failures return safe messages rather than logging secrets.
- **Source Revision:** sha256:b574329f1517401682301b304e805a7bdd59a59b5a924ab9bc9d058685b4181b

###### Item 4

- **Type:** source
- **Locator:** finalsource/be/src/main.ts
- **Observation:** JWT headers/payloads, query results and exception objects are not passed to logs on Goals paths. TypeORM logging is false; handled failures return safe messages rather than logging secrets.
- **Source Revision:** sha256:b574329f1517401682301b304e805a7bdd59a59b5a924ab9bc9d058685b4181b

###### Item 5

- **Type:** source
- **Locator:** finalsource/be/src/database/database.module.ts
- **Observation:** JWT headers/payloads, query results and exception objects are not passed to logs on Goals paths. TypeORM logging is false; handled failures return safe messages rather than logging secrets.
- **Source Revision:** sha256:b574329f1517401682301b304e805a7bdd59a59b5a924ab9bc9d058685b4181b


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/goals/goals.service.ts
- finalsource/be/src/modules/auth/jwt-auth.guard.ts
- finalsource/be/src/filters/http-exception.filter.ts
- finalsource/be/src/main.ts
- finalsource/be/src/database/database.module.ts

- **Result:** none_found
- **Observation:** Inspection of log arguments and framework/database configuration found no token/password/financial-record logging path. Absence of secret flow addresses CWE-532; absence of authentication-event logging is assessed separately under CWE-778.

- **Rationale:** Inspection of log arguments and framework/database configuration found no token/password/financial-record logging path. Absence of secret flow addresses CWE-532; absence of authentication-event logging is assessed separately under CWE-778.

#### Item 19

- **Sr Id:** SR-UC-013-A09-03
- **Sec Id:** SEC-A09-03
- **Cwe Id:** CWE-778
- **Category:** A09
- **Applicability:** applicable
- **Applicability Basis:** Authentication rejection/success and protected goal access are explicit scoped security events, but JwtAuthGuard and the centralized filter do not log them and no request/audit logger is installed.
- **Status:** unmet

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/jwt-auth.guard.ts
- **Observation:** Authentication rejection/success and protected goal access are explicit scoped security events, but JwtAuthGuard and the centralized filter do not log them and no request/audit logger is installed.
- **Source Revision:** sha256:b574329f1517401682301b304e805a7bdd59a59b5a924ab9bc9d058685b4181b

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/filters/http-exception.filter.ts
- **Observation:** Authentication rejection/success and protected goal access are explicit scoped security events, but JwtAuthGuard and the centralized filter do not log them and no request/audit logger is installed.
- **Source Revision:** sha256:b574329f1517401682301b304e805a7bdd59a59b5a924ab9bc9d058685b4181b

###### Item 3

- **Type:** source
- **Locator:** finalsource/be/src/main.ts
- **Observation:** Authentication rejection/success and protected goal access are explicit scoped security events, but JwtAuthGuard and the centralized filter do not log them and no request/audit logger is installed.
- **Source Revision:** sha256:b574329f1517401682301b304e805a7bdd59a59b5a924ab9bc9d058685b4181b


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/auth/jwt-auth.guard.ts
- finalsource/be/src/filters/http-exception.filter.ts
- finalsource/be/src/main.ts

- **Result:** contradiction_found
- **Observation:** Fully inspected source has no security-event logging hook. Nest startup logs are not authentication/access event records; operational quality is not inferred.

- **Rationale:** Fully inspected source has no security-event logging hook. Nest startup logs are not authentication/access event records; operational quality is not inferred.

#### Item 20

- **Sr Id:** SR-UC-013-A10-01
- **Sec Id:** SEC-A10-01
- **Cwe Id:** CWE-252
- **Category:** A10
- **Applicability:** applicable
- **Applicability Basis:** Repository promises are awaited inside catch boundaries; absent savings is checked before use; empty aggregates initialize to zero; returned goal categories are checked. Client cancellation and HTTP failure branches prevent stale state updates.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/goals/goals.service.ts
- **Observation:** Repository promises are awaited inside catch boundaries; absent savings is checked before use; empty aggregates initialize to zero; returned goal categories are checked. Client cancellation and HTTP failure branches prevent stale state updates.
- **Source Revision:** sha256:b574329f1517401682301b304e805a7bdd59a59b5a924ab9bc9d058685b4181b

###### Item 2

- **Type:** source
- **Locator:** finalsource/fe/src/hooks/useGoals.ts
- **Observation:** Repository promises are awaited inside catch boundaries; absent savings is checked before use; empty aggregates initialize to zero; returned goal categories are checked. Client cancellation and HTTP failure branches prevent stale state updates.
- **Source Revision:** sha256:b574329f1517401682301b304e805a7bdd59a59b5a924ab9bc9d058685b4181b

###### Item 3

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/jwt-auth.guard.ts
- **Observation:** Repository promises are awaited inside catch boundaries; absent savings is checked before use; empty aggregates initialize to zero; returned goal categories are checked. Client cancellation and HTTP failure branches prevent stale state updates.
- **Source Revision:** sha256:b574329f1517401682301b304e805a7bdd59a59b5a924ab9bc9d058685b4181b


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/goals/goals.service.ts
- finalsource/fe/src/hooks/useGoals.ts
- finalsource/be/src/modules/auth/jwt-auth.guard.ts

- **Result:** none_found
- **Observation:** Every scoped external call either yields typed domain data processed through explicit present/absent branches or throws to a handled error branch. No ignored error return or unhandled optional query result was found.

- **Rationale:** Every scoped external call either yields typed domain data processed through explicit present/absent branches or throws to a handled error branch. No ignored error return or unhandled optional query result was found.

#### Item 21

- **Sr Id:** SR-UC-013-A10-05
- **Sec Id:** SEC-A10-05
- **Cwe Id:** CWE-215
- **Category:** A10
- **Applicability:** applicable
- **Applicability Basis:** Goals has no debug statements exposing responses, tokens, internal exceptions or environment. Vite production build is used. Development Swagger contains API metadata, not credentials or goal records.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/goals/goals.service.ts
- **Observation:** Goals has no debug statements exposing responses, tokens, internal exceptions or environment. Vite production build is used. Development Swagger contains API metadata, not credentials or goal records.
- **Source Revision:** sha256:b574329f1517401682301b304e805a7bdd59a59b5a924ab9bc9d058685b4181b

###### Item 2

- **Type:** source
- **Locator:** finalsource/fe/src/hooks/useGoals.ts
- **Observation:** Goals has no debug statements exposing responses, tokens, internal exceptions or environment. Vite production build is used. Development Swagger contains API metadata, not credentials or goal records.
- **Source Revision:** sha256:b574329f1517401682301b304e805a7bdd59a59b5a924ab9bc9d058685b4181b

###### Item 3

- **Type:** source
- **Locator:** finalsource/be/src/filters/http-exception.filter.ts
- **Observation:** Goals has no debug statements exposing responses, tokens, internal exceptions or environment. Vite production build is used. Development Swagger contains API metadata, not credentials or goal records.
- **Source Revision:** sha256:b574329f1517401682301b304e805a7bdd59a59b5a924ab9bc9d058685b4181b

###### Item 4

- **Type:** source
- **Locator:** finalsource/be/src/main.ts
- **Observation:** Goals has no debug statements exposing responses, tokens, internal exceptions or environment. Vite production build is used. Development Swagger contains API metadata, not credentials or goal records.
- **Source Revision:** sha256:b574329f1517401682301b304e805a7bdd59a59b5a924ab9bc9d058685b4181b

###### Item 5

- **Type:** configuration
- **Locator:** finalsource/fe/Dockerfile
- **Observation:** Goals has no debug statements exposing responses, tokens, internal exceptions or environment. Vite production build is used. Development Swagger contains API metadata, not credentials or goal records.
- **Source Revision:** sha256:b574329f1517401682301b304e805a7bdd59a59b5a924ab9bc9d058685b4181b


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/goals/goals.service.ts
- finalsource/fe/src/hooks/useGoals.ts
- finalsource/be/src/filters/http-exception.filter.ts
- finalsource/be/src/main.ts
- finalsource/fe/Dockerfile

- **Result:** none_found
- **Observation:** Inspected executable debug/logging statements and build settings: no sensitive debug information is disclosed on the scoped paths. Presence of public schema metadata alone is not evidence of sensitive data exposure.

- **Rationale:** Inspected executable debug/logging statements and build settings: no sensitive debug information is disclosed on the scoped paths. Presence of public schema metadata alone is not evidence of sensitive data exposure.

#### Item 22

- **Sr Id:** SR-UC-013-A10-06
- **Sec Id:** SEC-A10-06
- **Cwe Id:** CWE-550
- **Category:** A10
- **Applicability:** applicable
- **Applicability Basis:** Database/processing exceptions are replaced with the UC safe HTTP500 message. Central error envelope omits SQL/stack/internal exception fields; UI shows the exact friendly loading error.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/goals/goals.service.ts
- **Observation:** Database/processing exceptions are replaced with the UC safe HTTP500 message. Central error envelope omits SQL/stack/internal exception fields; UI shows the exact friendly loading error.
- **Source Revision:** sha256:b574329f1517401682301b304e805a7bdd59a59b5a924ab9bc9d058685b4181b

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/filters/http-exception.filter.ts
- **Observation:** Database/processing exceptions are replaced with the UC safe HTTP500 message. Central error envelope omits SQL/stack/internal exception fields; UI shows the exact friendly loading error.
- **Source Revision:** sha256:b574329f1517401682301b304e805a7bdd59a59b5a924ab9bc9d058685b4181b

###### Item 3

- **Type:** source
- **Locator:** finalsource/fe/src/hooks/useGoals.ts
- **Observation:** Database/processing exceptions are replaced with the UC safe HTTP500 message. Central error envelope omits SQL/stack/internal exception fields; UI shows the exact friendly loading error.
- **Source Revision:** sha256:b574329f1517401682301b304e805a7bdd59a59b5a924ab9bc9d058685b4181b


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/goals/goals.service.ts
- finalsource/be/src/filters/http-exception.filter.ts
- finalsource/fe/src/hooks/useGoals.ts

- **Result:** none_found
- **Observation:** Observed DB-unavailable UI flow supports consistent handling. Filter returns HttpException messages, but Goals creates only the specified safe message on internal failures; no raw database exception is passed through on this endpoint.

- **Rationale:** Observed DB-unavailable UI flow supports consistent handling. Filter returns HttpException messages, but Goals creates only the specified safe message on internal failures; no raw database exception is passed through on this endpoint.


## Audit provenance

- **Canonical JSON:** docs/05-experiments/UC-013/UC-013-SOL61-MEDIUM-R03.json
- **Canonical SHA-256:** 55807718ae7e1dc8056d01facedb97fd9cb0c87f6b869e5e076faed4274be786
- **Researcher/auditor:** Hà Hoàng Lộc
- **Prompt artifact:** `null`
- **Schema artifact:** `null`
- **Configuration artifact:** docs/05-experiments/configurations/RQ3-SOL61-MEDIUM-20261011-UC013.json
- **Run activation artifact:** docs/02-construction/implementation/UC-013/runs/UC-013-SOL61-MEDIUM-R03/run-activation.json
- **Unknown/unavailable fields:** Preserved as `null` or explicit unavailable reasons from canonical JSON.

## Additional canonical fields

### Timing Provenance

#### Initial Start

- **At:** 2026-10-11T21:27:15.706+07:00
- **Epoch Ms:** 1791728835707
- **Uc Id:** UC-013
- **Run Id:** UC-013-SOL61-MEDIUM-R03
- **Phase:** initial_generation
- **Event:** start
- **Source Revision:** sha256:e2d0cfd2f5a943272a7ae43eafa898f0d52933f6ff72c7cc4ea5bba4138fe3e8

#### Initial End

- **At:** 2026-10-11T21:29:10.168+07:00
- **Epoch Ms:** 1791728950169
- **Uc Id:** UC-013
- **Run Id:** UC-013-SOL61-MEDIUM-R03
- **Phase:** initial_generation
- **Event:** end
- **Source Revision:** sha256:b574329f1517401682301b304e805a7bdd59a59b5a924ab9bc9d058685b4181b


- **Manual Estimates Unavailable Reason:** No three expert estimates supplied for this run.

### Ui

- **Metric:** RGB local SSIM; separable Gaussian window 11x11 sigma1.5; K1=.01 K2=.03; range255; 5px boundary excluded

#### Viewport

- **Width:** 1440
- **Height:** 1024

- **Threshold:** 0.9
- **Screenshot:** docs/03-audit/UC-013/populated-first-pass.png
- **Reference:** resource/figma-design-dataset/2026-10-11-003/nodes/66-5829/export.png
- **Limitations:** Runtime goal values, dates, profile and currency-free amount format differ from Figma examples as required by approved API contract.
- **Visible Group Coverage Percent:** 100
- **Coverage Record:** docs/02-construction/implementation/UC-013/ui-mapping-decision.md
- **Editable Node Coverage Unavailable Reason:** Frozen frame is a single image; nested editable nodes were not captured.
- **Perceptual Similarity:** 0.9092076450767536

#### Weighted Checkpoints

##### Visible Elements

- **Weight:** 20
- **Score:** 100

##### Hierarchy Layout

- **Weight:** 25
- **Score:** 100

##### Spacing Dimensions

- **Weight:** 15
- **Score:** 95

##### Typography Colors Assets

- **Weight:** 15
- **Score:** 90

##### Interaction States

- **Weight:** 15
- **Score:** 100

##### Responsive Behavior

- **Weight:** 10
- **Score:** `null`
- **Unavailable Reason:** Browser viewport override did not take effect: newly created tab reported innerWidth1280/innerHeight720 after390x844 request. No responsive score inferred from desktop screenshot.


- **Weighted Evaluable Coverage Percent:** 90
- **Weighted Score Method:** Sum weight*score over observed checkpoints / sum evaluable weights; SSIM is reported separately.

- **Flow Accuracy Basis:** All UC main-flow and alternative/exception groups observed; bounded smoke inspection, no functional test cases.
- **Runtime Evidence:** docs/03-audit/UC-013/runtime-final.json
- **Repair Loop Closed:** `true`
- **Repair Loop Closed At:** 2026-10-11T21:36:47.225950+07:00
- **First Pass Telemetry:** docs/02-construction/implementation/UC-013/runs/UC-013-SOL61-MEDIUM-R03/first-pass-telemetry.json

### Measurement Limitations

- Effective model/snapshot/reasoning and per-generation tokens not exposed by session tooling.
- Three independent expert estimates not supplied.
- Responsive score unavailable because browser viewport control did not apply; inspected weighted UI coverage90%.
- Complexity rubric scoring was performed after generation; not claimed as prospective.

### Metrics Calculation

- **Schema Version:** 1
- **Calculator:** .codex/skills/audit-generation-metrics/scripts/calculate_metrics.py
- **Persisted:** `true`
