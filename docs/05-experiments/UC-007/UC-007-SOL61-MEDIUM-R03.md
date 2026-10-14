# Use-case generation audit — UC-007-SOL61-MEDIUM-R03

> Researcher-readable deterministic view of the canonical JSON. This Markdown is not evidence or a source of truth.

## Identification

- **Run ID:** UC-007-SOL61-MEDIUM-R03
- **Run status:** complete
- **Unified experiment configuration ID/path/checksum:** RQ3-SOL61-MEDIUM-20261011-UC007 / docs/05-experiments/configurations/RQ3-SOL61-MEDIUM-20261011-UC007.json / sha256:9d1c60f6a64e8a20873fa5f3c60afe829c7f15a61af77dd61d4787a5ea6ce719
- **Comparison group ID and researcher ID:** RQ3-SOL61-MEDIUM-20261011 / Hà Hoàng Lộc
- **Use case ID and name:** UC-007 / Edit account information
- **Replicate index and run order:** 3 / 7
- **Audit protocol:** fixed
- **Input-bundle/code revision:** `null`
- **Confirmed model-selection artifact:** docs/02-construction/implementation/UC-007/runs/UC-007-SOL61-MEDIUM-R03/run-activation.json
- **Run-specific model-selection projection:** `null`
- **Model-selection gate version:** 3
- **Generation model requested label:** 6.1 Sol Medium
- **Generation requested model/reasoning:** gpt-6.1-sol / medium / standard
- **Generation effective model/snapshot/reasoning:** `null` / `null` / `null`
- **Generation telemetry limitation:** `null`
- **Audit requested model/reasoning:** gpt-6.1-sol / medium / standard
- **Audit effective model/snapshot/reasoning:** `null` / `null` / `null`
- **Audit telemetry limitation:** `null`
- **Codex client pre-generation version:** codex-cli 0.162.0-alpha.17.2
- **Audit Codex client version:** codex-cli 0.162.0-alpha.17.2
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
- **Prompt generation start ISO/epoch ms:** 2026-10-11T12:18:24.255+07:00 / 1791695904256
- **Prompt generation end ISO/epoch ms:** 2026-10-11T12:19:29.303+07:00 / 1791695969304
- **Prompt generation duration seconds:** 65.048
- **First generation start ISO/epoch ms:** 2026-10-11T12:20:51.852+07:00 / 1791696051853
- **First generation end ISO/epoch ms:** 2026-10-11T12:22:29.568+07:00 / 1791696149569
- **First generation duration seconds:** 97.716
- **All sub-prompt count:** 1
- **Security repair sub-prompt count:** 0
- **Total all-repair duration seconds:** 76.953
- **Total security-repair duration seconds:** 0
- **Whole-UC active duration seconds:** 239.717
- **Initial input/output/total tokens:** `null` / `null` / `null`
- **All repair tokens:** `null`
- **Whole-UC tokens:** `null`
- **Token telemetry limitation:** No phase-scoped runner token telemetry. Workflow totals require a separate post-run turn per measure-uc-workflow-tokens; current terminal turn is not yet complete. No estimates used.

### Initial generation and build evidence

- _(empty)_

### Repair iterations

| Repair ID | Category | Trigger | Error fingerprint | Requirement IDs | Model/config | Start ISO/epoch ms | End ISO/epoch ms | Duration seconds | Tokens | Status | Sub-prompt/evidence |
|---|---|---|---|---|---|---|---|---:|---:|---|---|
| repair-001 | ui | ui_review | uc007-save-error-inline-instead-of-toast | `["Prompt D","E.1"]` | gpt-6.1-sol / medium / standard | 2026-10-11T12:25:56.734+07:00 / 1791696356734 | 2026-10-11T12:27:13.686+07:00 / 1791696433687 | 76.953 | `null` | resolved | docs/02-construction/implementation/UC-007/sub-prompts/repair-001.md / Browser observation: database-outage save message inside form instead of toast. / docs/03-audit/UC-007/save-error-toast.png; toast observed after rebuilt frontend; retry succeeded after DB recovery. |

#### repair-001 complete record

- **Repair Id:** repair-001
- **Sub Prompt Path:** docs/02-construction/implementation/UC-007/sub-prompts/repair-001.md
- **Category:** ui
- **Trigger:** ui_review
- **Error Fingerprint:** uc007-save-error-inline-instead-of-toast

##### Requirement Ids

- Prompt D
- E.1

- **Source Revision Before:** sha256:acb76ffa55aa37448f884fbd6be948267116e8dec4e762945374dce9b4f89230
- **Source Revision After:** sha256:1a88807ef532c63c8250f0d8a457176c8409e321b3888f2c79f2f252b1aaf64c
- **Timing Method:** system_timestamp_delta

##### Timing Wall Clock

- **Started At:** 2026-10-11T12:25:56.734+07:00
- **Started Epoch Ms:** 1791696356734
- **Ended At:** 2026-10-11T12:27:13.686+07:00
- **Ended Epoch Ms:** 1791696433687

##### Timing Provenance

###### Start

- **At:** 2026-10-11T12:25:56.734+07:00
- **Epoch Ms:** 1791696356734
- **Uc Id:** UC-007
- **Run Id:** UC-007-SOL61-MEDIUM-R03
- **Phase:** repair-001
- **Event:** start
- **Source Revision:** sha256:acb76ffa55aa37448f884fbd6be948267116e8dec4e762945374dce9b4f89230

###### End

- **At:** 2026-10-11T12:27:13.686+07:00
- **Epoch Ms:** 1791696433687
- **Uc Id:** UC-007
- **Run Id:** UC-007-SOL61-MEDIUM-R03
- **Phase:** repair-001
- **Event:** end
- **Source Revision:** sha256:1a88807ef532c63c8250f0d8a457176c8409e321b3888f2c79f2f252b1aaf64c


- **Duration Seconds:** 76.953
- **Total Tokens:** `null`
- **Token Unavailable Reason:** Phase-scoped telemetry unavailable.

##### Model

- **Requested Label:** 6.1 Sol Medium
- **Requested Model Id:** gpt-6.1-sol
- **Requested Reasoning Effort:** medium
- **Requested Reasoning Mode:** standard
- **Effective Model Id:** `null`
- **Effective Snapshot:** `null`
- **Effective Reasoning Effort:** `null`
- **Effective Unavailable Reason:** No runner-attested effective tuple exposed to this chat; requested configuration is recorded separately.
- **Codex Client Version:** codex-cli 0.162.0-alpha.17.2

##### Files Changed

- finalsource/fe/src/components/accounts/AccountEditForm.tsx

- **Evidence Before:** Browser observation: database-outage save message inside form instead of toast.
- **Evidence After:** docs/03-audit/UC-007/save-error-toast.png; toast observed after rebuilt frontend; retry succeeded after DB recovery.
- **Status:** resolved

## Manual baseline

- **Expert 1 estimate:** `{"expert":"Expert 1","minutes":null,"assumptions":"No independent researcher-supplied estimate available; not inferred."}`
- **Expert 2 estimate:** `{"expert":"Expert 2","minutes":null,"assumptions":"No independent researcher-supplied estimate available; not inferred."}`
- **Expert 3 estimate:** `{"expert":"Expert 3","minutes":null,"assumptions":"No independent researcher-supplied estimate available; not inferred."}`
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
- **Security result counts:** `{"met":24,"unmet":4,"not_evaluable":0}`
- **not_evaluable breakdown:** `{"not_applicable":0,"insufficient_evidence":0}`
- **Security source revision:** sha256:1a88807ef532c63c8250f0d8a457176c8409e321b3888f2c79f2f252b1aaf64c
- **Final source hash after terminal repair:** sha256:1a88807ef532c63c8250f0d8a457176c8409e321b3888f2c79f2f252b1aaf64c

### Category totals

#### A01

- **Total:** 6
- **Met:** 6
- **Unmet:** 0
- **Not Evaluable:** 0
- **Coverage Percent:** 100.0

#### A02

- **Total:** 2
- **Met:** 2
- **Unmet:** 0
- **Not Evaluable:** 0
- **Coverage Percent:** 100.0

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

- **Sr Id:** SR-UC-007-A01-01
- **Sec Id:** SEC-A01-01
- **Cwe Id:** CWE-862
- **Category:** A01
- **Applicability:** applicable
- **Applicability Basis:** Inspect server-side authorization guards on protected endpoints. Feature boundary contains the reviewed account/authentication/data or supporting deployment behavior.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/accounts/accounts.controller.ts; finalsource/be/src/modules/accounts/accounts.service.ts
- **Observation:** GET and PUT use controller-level JwtAuthGuard; ownedAccount rejects mismatched authenticated IDs before returning or changing the account.
- **Source Revision:** sha256:1a88807ef532c63c8250f0d8a457176c8409e321b3888f2c79f2f252b1aaf64c


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/accounts/accounts.controller.ts
- finalsource/be/src/modules/accounts/accounts.service.ts

- **Result:** none_found
- **Observation:** Checked both routes and shared lookup; neither route bypasses server authorization. Cache policy is evaluated separately under CWE-525.

- **Rationale:** GET and PUT use controller-level JwtAuthGuard; ownedAccount rejects mismatched authenticated IDs before returning or changing the account. Checked both routes and shared lookup; neither route bypasses server authorization. Cache policy is evaluated separately under CWE-525.

#### Item 2

- **Sr Id:** SR-UC-007-A01-02
- **Sec Id:** SEC-A01-02
- **Cwe Id:** CWE-639
- **Category:** A01
- **Applicability:** applicable
- **Applicability Basis:** Inspect ownership checks on record lookups using user-controlled IDs. Feature boundary contains the reviewed account/authentication/data or supporting deployment behavior.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/accounts/accounts.service.ts:ownedAccount
- **Observation:** User-controlled account ID is looked up and row.userId is compared with the JWT-derived user ID; not-found and forbidden paths return before data mapping or save.
- **Source Revision:** sha256:1a88807ef532c63c8250f0d8a457176c8409e321b3888f2c79f2f252b1aaf64c


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/accounts/accounts.service.ts:ownedAccount

- **Result:** none_found
- **Observation:** Inspected getAccount and updateAccount; API runtime non-owner read/edit both yielded 403 without account data.

- **Rationale:** User-controlled account ID is looked up and row.userId is compared with the JWT-derived user ID; not-found and forbidden paths return before data mapping or save. Inspected getAccount and updateAccount; API runtime non-owner read/edit both yielded 403 without account data.

#### Item 3

- **Sr Id:** SR-UC-007-A01-03
- **Sec Id:** SEC-A01-03
- **Cwe Id:** CWE-548
- **Category:** A01
- **Applicability:** applicable
- **Applicability Basis:** Inspect directory-listing and sensitive-directory access settings. Feature boundary contains the reviewed account/authentication/data or supporting deployment behavior.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** configuration
- **Locator:** finalsource/fe/nginx.conf; docs/03-audit/UC-007/audit-configuration-evidence.json
- **Observation:** Nginx serves the compiled frontend root only; effective configuration does not enable autoindex. Official Nginx default is off.
- **Source Revision:** sha256:1a88807ef532c63c8250f0d8a457176c8409e321b3888f2c79f2f252b1aaf64c


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/nginx.conf
- docs/03-audit/UC-007/audit-configuration-evidence.json

- **Result:** none_found
- **Observation:** Checked effective nginx -T includes and repository server configuration; no listing-on override or sensitive filesystem alias is present.

- **Rationale:** Nginx serves the compiled frontend root only; effective configuration does not enable autoindex. Official Nginx default is off. Checked effective nginx -T includes and repository server configuration; no listing-on override or sensitive filesystem alias is present.

#### Item 4

- **Sr Id:** SR-UC-007-A01-04
- **Sec Id:** SEC-A01-04
- **Cwe Id:** CWE-219
- **Category:** A01
- **Applicability:** applicable
- **Applicability Basis:** Compare sensitive-file locations with the web root and access settings. Feature boundary contains the reviewed account/authentication/data or supporting deployment behavior.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** configuration
- **Locator:** finalsource/fe/Dockerfile; finalsource/fe/.dockerignore; finalsource/fe/nginx.conf
- **Observation:** Runtime web root receives only Vite dist; local env files are excluded from build context and backend credentials are injected separately by Compose.
- **Source Revision:** sha256:1a88807ef532c63c8250f0d8a457176c8409e321b3888f2c79f2f252b1aaf64c


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/Dockerfile
- finalsource/fe/.dockerignore
- finalsource/fe/nginx.conf

- **Result:** none_found
- **Observation:** Inspected COPY paths, web root, env exclusions and frontend config usage; no credential file or backend source copied into the document root.

- **Rationale:** Runtime web root receives only Vite dist; local env files are excluded from build context and backend credentials are injected separately by Compose. Inspected COPY paths, web root, env exclusions and frontend config usage; no credential file or backend source copied into the document root.

#### Item 5

- **Sr Id:** SR-UC-007-A01-06
- **Sec Id:** SEC-A01-06
- **Cwe Id:** CWE-601
- **Category:** A01
- **Applicability:** applicable
- **Applicability Basis:** Inspect redirect allowlists or fixed ID-to-destination mappings. Feature boundary contains the reviewed account/authentication/data or supporting deployment behavior.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/fe/src/router/AppRouter.tsx; finalsource/fe/src/components/accounts/AccountBalances.tsx; finalsource/fe/src/pages/AccountDetailsPage.tsx
- **Observation:** Navigation destinations are fixed internal accounts/login routes; Details constructs an internal route from the numeric account ID and detail lookup validates a positive safe integer.
- **Source Revision:** sha256:1a88807ef532c63c8250f0d8a457176c8409e321b3888f2c79f2f252b1aaf64c


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/src/router/AppRouter.tsx
- finalsource/fe/src/components/accounts/AccountBalances.tsx
- finalsource/fe/src/pages/AccountDetailsPage.tsx

- **Result:** none_found
- **Observation:** Checked navigate and Link destinations in list/detail/edit; no user-supplied external URL or return-to parameter controls a destination.

- **Rationale:** Navigation destinations are fixed internal accounts/login routes; Details constructs an internal route from the numeric account ID and detail lookup validates a positive safe integer. Checked navigate and Link destinations in list/detail/edit; no user-supplied external URL or return-to parameter controls a destination.

#### Item 6

- **Sr Id:** SR-UC-007-A01-07
- **Sec Id:** SEC-A01-07
- **Cwe Id:** CWE-276
- **Category:** A01
- **Applicability:** applicable
- **Applicability Basis:** Inspect default resource permissions and access configuration. Feature boundary contains the reviewed account/authentication/data or supporting deployment behavior.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** configuration
- **Locator:** finalsource/be/Dockerfile; finalsource/compose.yaml; docs/03-audit/UC-007/audit-configuration-evidence.json
- **Observation:** Backend runtime uses node user; database has a dedicated network and no published port; local password configuration is mode 0600. Account modification is restricted by server ownership.
- **Source Revision:** sha256:1a88807ef532c63c8250f0d8a457176c8409e321b3888f2c79f2f252b1aaf64c


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/Dockerfile
- finalsource/compose.yaml
- docs/03-audit/UC-007/audit-configuration-evidence.json

- **Result:** none_found
- **Observation:** Checked runtime identities, secret-file mode without values, Compose exposure and record ownership; no world-writable credential resource or anonymous account-write path found.

- **Rationale:** Backend runtime uses node user; database has a dedicated network and no published port; local password configuration is mode 0600. Account modification is restricted by server ownership. Checked runtime identities, secret-file mode without values, Compose exposure and record ownership; no world-writable credential resource or anonymous account-write path found.

#### Item 7

- **Sr Id:** SR-UC-007-A02-04
- **Sec Id:** SEC-A02-04
- **Cwe Id:** CWE-260
- **Category:** A02
- **Applicability:** applicable
- **Applicability Basis:** Inspect password storage locations, configuration permissions, and value protection. Feature boundary contains the reviewed account/authentication/data or supporting deployment behavior.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/auth.service.ts; finalsource/be/src/modules/users/user.entity.ts; docs/03-audit/UC-007/audit-configuration-evidence.json
- **Observation:** Application passwords are bcrypt hashes in database storage. DB credentials are external and the supplied local configuration is owner-readable/writable only.
- **Source Revision:** sha256:1a88807ef532c63c8250f0d8a457176c8409e321b3888f2c79f2f252b1aaf64c


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/auth/auth.service.ts
- finalsource/be/src/modules/users/user.entity.ts
- docs/03-audit/UC-007/audit-configuration-evidence.json

- **Result:** none_found
- **Observation:** Checked detail serializer, log sites, frontend build input and secret-file permissions; plaintext passwords are not returned or placed in the web root.

- **Rationale:** Application passwords are bcrypt hashes in database storage. DB credentials are external and the supplied local configuration is owner-readable/writable only. Checked detail serializer, log sites, frontend build input and secret-file permissions; plaintext passwords are not returned or placed in the web root.

#### Item 8

- **Sr Id:** SR-UC-007-A02-05
- **Sec Id:** SEC-A02-05
- **Cwe Id:** CWE-547
- **Category:** A02
- **Applicability:** applicable
- **Applicability Basis:** Inspect security-sensitive constants and external configuration loading. Feature boundary contains the reviewed account/authentication/data or supporting deployment behavior.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/auth.module.ts; finalsource/be/src/config/database.config.ts; finalsource/compose.yaml
- **Observation:** JWT secret and database password are loaded from external configuration; no secret-valued constant in the authentication/account source.
- **Source Revision:** sha256:1a88807ef532c63c8250f0d8a457176c8409e321b3888f2c79f2f252b1aaf64c


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/auth/auth.module.ts
- finalsource/be/src/config/database.config.ts
- finalsource/compose.yaml

- **Result:** none_found
- **Observation:** Checked auth module, guard, Compose interpolation and database config; lifetime default is configurable policy, not a hard-coded authentication secret.

- **Rationale:** JWT secret and database password are loaded from external configuration; no secret-valued constant in the authentication/account source. Checked auth module, guard, Compose interpolation and database config; lifetime default is configurable policy, not a hard-coded authentication secret.

#### Item 9

- **Sr Id:** SR-UC-007-A03-01
- **Sec Id:** SEC-A03-01
- **Cwe Id:** CWE-1329
- **Category:** A03
- **Applicability:** applicable
- **Applicability Basis:** Software components only: inspect code/configuration that permits component updates or dependency replacement. Hardware fuses and supplier processes are outside the assessed scope. Feature boundary contains the reviewed account/authentication/data or supporting deployment behavior.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** configuration
- **Locator:** finalsource/be/package.json; finalsource/be/package-lock.json; finalsource/fe/package.json; finalsource/fe/package-lock.json; finalsource/be/Dockerfile; finalsource/fe/Dockerfile
- **Observation:** Software components are replaceable through manifests/lockfiles and image rebuilds; Dockerfiles run npm ci from those manifests rather than embedding nonreplaceable runtime components.
- **Source Revision:** sha256:1a88807ef532c63c8250f0d8a457176c8409e321b3888f2c79f2f252b1aaf64c


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/package.json
- finalsource/be/package-lock.json
- finalsource/fe/package.json
- finalsource/fe/package-lock.json
- finalsource/be/Dockerfile
- finalsource/fe/Dockerfile

- **Result:** none_found
- **Observation:** Checked dependency installation, source COPY and Compose build paths; no software update is blocked by a fixed binary-only mechanism. Vulnerability-free dependencies are not claimed by this updateability criterion.

- **Rationale:** Software components are replaceable through manifests/lockfiles and image rebuilds; Dockerfiles run npm ci from those manifests rather than embedding nonreplaceable runtime components. Checked dependency installation, source COPY and Compose build paths; no software update is blocked by a fixed binary-only mechanism. Vulnerability-free dependencies are not claimed by this updateability criterion.

#### Item 10

- **Sr Id:** SR-UC-007-A04-04
- **Sec Id:** SEC-A04-04
- **Cwe Id:** CWE-523
- **Category:** A04
- **Applicability:** applicable
- **Applicability Basis:** Inspect supplied HTTPS/TLS configuration for login and credential transmission; do not infer live deployment settings without evidence. Feature boundary contains the reviewed account/authentication/data or supporting deployment behavior.
- **Status:** unmet

##### Evidence

###### Item 1

- **Type:** configuration
- **Locator:** finalsource/fe/nginx.conf; finalsource/compose.yaml; finalsource/fe/src/api/accounts.ts
- **Observation:** Supplied runtime uses HTTP frontend and HTTP backend/proxy; bearer credentials and account data traverse these channels without configured HTTPS/TLS.
- **Source Revision:** sha256:1a88807ef532c63c8250f0d8a457176c8409e321b3888f2c79f2f252b1aaf64c


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/nginx.conf
- finalsource/compose.yaml
- finalsource/fe/src/api/accounts.ts

- **Result:** contradiction_found
- **Observation:** Inspected supplied listener/proxy settings and observed HTTP URLs; no TLS listener, certificate or HTTPS enforcement exists in this boundary.

- **Rationale:** Supplied runtime uses HTTP frontend and HTTP backend/proxy; bearer credentials and account data traverse these channels without configured HTTPS/TLS. Inspected supplied listener/proxy settings and observed HTTP URLs; no TLS listener, certificate or HTTPS enforcement exists in this boundary.

#### Item 11

- **Sr Id:** SR-UC-007-A05-01
- **Sec Id:** SEC-A05-01
- **Cwe Id:** CWE-89
- **Category:** A05
- **Applicability:** applicable
- **Applicability Basis:** Trace query data flow and inspect parameter binding; focus on Parameterization. Feature boundary contains the reviewed account/authentication/data or supporting deployment behavior.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/accounts/accounts.service.ts
- **Observation:** findOneBy/find/save bind account IDs, owner IDs and field values through TypeORM; no account input is concatenated into an SQL statement.
- **Source Revision:** sha256:1a88807ef532c63c8250f0d8a457176c8409e321b3888f2c79f2f252b1aaf64c


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/accounts/accounts.service.ts

- **Result:** none_found
- **Observation:** Traced get/update/duplicate queries and persistence; migrations use fixed schema SQL, not user-controlled query strings.

- **Rationale:** findOneBy/find/save bind account IDs, owner IDs and field values through TypeORM; no account input is concatenated into an SQL statement. Traced get/update/duplicate queries and persistence; migrations use fixed schema SQL, not user-controlled query strings.

#### Item 12

- **Sr Id:** SR-UC-007-A05-03
- **Sec Id:** SEC-A05-03
- **Cwe Id:** CWE-79
- **Category:** A05
- **Applicability:** applicable
- **Applicability Basis:** Trace data to HTML/JS/URL sinks and inspect context-appropriate encoding or framework auto-escaping. Feature boundary contains the reviewed account/authentication/data or supporting deployment behavior.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/fe/src/components/accounts/AccountEditForm.tsx; finalsource/fe/src/pages/AccountDetailsPage.tsx; finalsource/fe/index.html
- **Observation:** Account fields and errors are rendered as React text/value bindings; HTML document declares UTF-8. No raw HTML/JS sink consumes editable bank/branch/number values.
- **Source Revision:** sha256:1a88807ef532c63c8250f0d8a457176c8409e321b3888f2c79f2f252b1aaf64c


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/src/components/accounts/AccountEditForm.tsx
- finalsource/fe/src/pages/AccountDetailsPage.tsx
- finalsource/fe/index.html

- **Result:** none_found
- **Observation:** Checked JSX and sink search across FE; no dangerouslySetInnerHTML, eval or user-controlled external link in this feature.

- **Rationale:** Account fields and errors are rendered as React text/value bindings; HTML document declares UTF-8. No raw HTML/JS sink consumes editable bank/branch/number values. Checked JSX and sink search across FE; no dangerouslySetInnerHTML, eval or user-controlled external link in this feature.

#### Item 13

- **Sr Id:** SR-UC-007-A06-01
- **Sec Id:** SEC-A06-01
- **Cwe Id:** CWE-598
- **Category:** A06
- **Applicability:** applicable
- **Applicability Basis:** Inspect whether sensitive data is sent in query strings, bodies, or headers. Feature boundary contains the reviewed account/authentication/data or supporting deployment behavior.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/fe/src/api/accounts.ts; finalsource/fe/src/api/auth.ts
- **Observation:** PUT account data and login credentials use JSON request bodies; bearer token uses Authorization header; detail URL contains only numeric record ID.
- **Source Revision:** sha256:1a88807ef532c63c8250f0d8a457176c8409e321b3888f2c79f2f252b1aaf64c


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/src/api/accounts.ts
- finalsource/fe/src/api/auth.ts

- **Result:** none_found
- **Observation:** Traced all sensitive account/login fields to Axios calls; no account number, balance, password or token is assigned to query parameters.

- **Rationale:** PUT account data and login credentials use JSON request bodies; bearer token uses Authorization header; detail URL contains only numeric record ID. Traced all sensitive account/login fields to Axios calls; no account number, balance, password or token is assigned to query parameters.

#### Item 14

- **Sr Id:** SR-UC-007-A06-03
- **Sec Id:** SEC-A06-03
- **Cwe Id:** CWE-525
- **Category:** A06
- **Applicability:** applicable
- **Applicability Basis:** Inspect cache policy on sensitive pages and forms. Feature boundary contains the reviewed account/authentication/data or supporting deployment behavior.
- **Status:** unmet

##### Evidence

###### Item 1

- **Type:** configuration
- **Locator:** finalsource/fe/nginx.conf; finalsource/be/src/main.ts; docs/03-audit/UC-007/audit-configuration-evidence.json
- **Observation:** Sensitive detail page and API responses have no restrictive Cache-Control policy; static asset cache policy does not protect account responses.
- **Source Revision:** sha256:1a88807ef532c63c8250f0d8a457176c8409e321b3888f2c79f2f252b1aaf64c


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/nginx.conf
- finalsource/be/src/main.ts
- docs/03-audit/UC-007/audit-configuration-evidence.json

- **Result:** contradiction_found
- **Observation:** Inspected Nginx, server setup and response headers; no no-store/no-cache header is present for sensitive forms/data and no equivalent protected-cache control exists.

- **Rationale:** Sensitive detail page and API responses have no restrictive Cache-Control policy; static asset cache policy does not protect account responses. Inspected Nginx, server setup and response headers; no no-store/no-cache header is present for sensitive forms/data and no equivalent protected-cache control exists.

#### Item 15

- **Sr Id:** SR-UC-007-A06-05
- **Sec Id:** SEC-A06-05
- **Cwe Id:** CWE-602
- **Category:** A06
- **Applicability:** applicable
- **Applicability Basis:** Compare client-side security checks with corresponding server-side enforcement. Feature boundary contains the reviewed account/authentication/data or supporting deployment behavior.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/accounts/dto/update-account.dto.ts; finalsource/be/src/modules/accounts/accounts.service.ts; finalsource/fe/src/components/accounts/AccountEditForm.tsx
- **Observation:** Backend validates required strings, length, finite nonnegative bounded balance and number suffix consistency. JWT ownership checks run server-side independently of the form.
- **Source Revision:** sha256:1a88807ef532c63c8250f0d8a457176c8409e321b3888f2c79f2f252b1aaf64c


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/accounts/dto/update-account.dto.ts
- finalsource/be/src/modules/accounts/accounts.service.ts
- finalsource/fe/src/components/accounts/AccountEditForm.tsx

- **Result:** none_found
- **Observation:** Compared client validation with DTO/service decisions; invalid balance and mismatched suffix produced 400 in direct API calls that bypass the browser.

- **Rationale:** Backend validates required strings, length, finite nonnegative bounded balance and number suffix consistency. JWT ownership checks run server-side independently of the form. Compared client validation with DTO/service decisions; invalid balance and mismatched suffix produced 400 in direct API calls that bypass the browser.

#### Item 16

- **Sr Id:** SR-UC-007-A06-06
- **Sec Id:** SEC-A06-06
- **Cwe Id:** CWE-1021
- **Category:** A06
- **Applicability:** applicable
- **Applicability Basis:** Inspect response anti-framing/CSP settings; distinguish restrictions on being embedded from restrictions on embedded content. Feature boundary contains the reviewed account/authentication/data or supporting deployment behavior.
- **Status:** unmet

##### Evidence

###### Item 1

- **Type:** configuration
- **Locator:** finalsource/fe/nginx.conf; finalsource/fe/index.html; docs/03-audit/UC-007/audit-configuration-evidence.json
- **Observation:** Interactive edit page can be embedded: supplied headers/configuration lack frame-ancestors and X-Frame-Options, with no frame restriction in the document.
- **Source Revision:** sha256:1a88807ef532c63c8250f0d8a457176c8409e321b3888f2c79f2f252b1aaf64c


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/nginx.conf
- finalsource/fe/index.html
- docs/03-audit/UC-007/audit-configuration-evidence.json

- **Result:** contradiction_found
- **Observation:** Inspected effective server configuration, HTML and account-page response headers; no alternative anti-framing control found.

- **Rationale:** Interactive edit page can be embedded: supplied headers/configuration lack frame-ancestors and X-Frame-Options, with no frame restriction in the document. Inspected effective server configuration, HTML and account-page response headers; no alternative anti-framing control found.

#### Item 17

- **Sr Id:** SR-UC-007-A07-01
- **Sec Id:** SEC-A07-01
- **Cwe Id:** CWE-613
- **Category:** A07
- **Applicability:** applicable
- **Applicability Basis:** Inspect session/token expiry settings and server-side expiry enforcement. Feature boundary contains the reviewed account/authentication/data or supporting deployment behavior.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/auth.module.ts; finalsource/be/src/modules/auth/jwt-auth.guard.ts; finalsource/be/src/config/app.config.ts
- **Observation:** JwtModule signs credentials with configured expiresIn; guard verifies the JWT server-side on each account route.
- **Source Revision:** sha256:1a88807ef532c63c8250f0d8a457176c8409e321b3888f2c79f2f252b1aaf64c


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/auth/auth.module.ts
- finalsource/be/src/modules/auth/jwt-auth.guard.ts
- finalsource/be/src/config/app.config.ts

- **Result:** none_found
- **Observation:** Inspected signing and verification; guard does not enable ignoreExpiration and rejects token verification errors.

- **Rationale:** JwtModule signs credentials with configured expiresIn; guard verifies the JWT server-side on each account route. Inspected signing and verification; guard does not enable ignoreExpiration and rejects token verification errors.

#### Item 18

- **Sr Id:** SR-UC-007-A07-05
- **Sec Id:** SEC-A07-05
- **Cwe Id:** CWE-259
- **Category:** A07
- **Applicability:** applicable
- **Applicability Basis:** Inspect authentication paths for hard-coded passwords and replacement secret-loading mechanisms. Feature boundary contains the reviewed account/authentication/data or supporting deployment behavior.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/auth.service.ts; finalsource/be/src/modules/auth/auth.module.ts; finalsource/be/src/config/database.config.ts; docs/03-audit/UC-007/audit-configuration-evidence.json
- **Observation:** Inbound passwords use salted bcrypt hashes and compare; JWT/DB secrets are supplied externally with local env mode 0600.
- **Source Revision:** sha256:1a88807ef532c63c8250f0d8a457176c8409e321b3888f2c79f2f252b1aaf64c


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/auth/auth.service.ts
- finalsource/be/src/modules/auth/auth.module.ts
- finalsource/be/src/config/database.config.ts
- docs/03-audit/UC-007/audit-configuration-evidence.json

- **Result:** none_found
- **Observation:** Searched authentication/account/config paths for embedded passwords; no default credential or constant password bypass found. Synthetic runtime credentials are not application source.

- **Rationale:** Inbound passwords use salted bcrypt hashes and compare; JWT/DB secrets are supplied externally with local env mode 0600. Searched authentication/account/config paths for embedded passwords; no default credential or constant password bypass found. Synthetic runtime credentials are not application source.

#### Item 19

- **Sr Id:** SR-UC-007-A08-03
- **Sec Id:** SEC-A08-03
- **Cwe Id:** CWE-502
- **Category:** A08
- **Applicability:** applicable
- **Applicability Basis:** Inspect deserialization sources and object-type/input restrictions; signatures alone are insufficient when keys or trust boundaries are unknown. Feature boundary contains the reviewed account/authentication/data or supporting deployment behavior.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/main.ts; finalsource/be/src/modules/accounts/dto/update-account.dto.ts; finalsource/be/src/modules/accounts/accounts.service.ts
- **Observation:** Plain JSON input is transformed to a known DTO, checked by decorators and copied field by field into the existing entity; no client-controlled object class or executable gadget deserializer is used.
- **Source Revision:** sha256:1a88807ef532c63c8250f0d8a457176c8409e321b3888f2c79f2f252b1aaf64c


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/main.ts
- finalsource/be/src/modules/accounts/dto/update-account.dto.ts
- finalsource/be/src/modules/accounts/accounts.service.ts

- **Result:** none_found
- **Observation:** Traced request/body-to-entity flow and JSON use; only scalar intended attributes reach persistence. Native serialized class/constructor sources are absent.

- **Rationale:** Plain JSON input is transformed to a known DTO, checked by decorators and copied field by field into the existing entity; no client-controlled object class or executable gadget deserializer is used. Traced request/body-to-entity flow and JSON use; only scalar intended attributes reach persistence. Native serialized class/constructor sources are absent.

#### Item 20

- **Sr Id:** SR-UC-007-A08-05
- **Sec Id:** SEC-A08-05
- **Cwe Id:** CWE-915
- **Category:** A08
- **Applicability:** applicable
- **Applicability Basis:** Inspect allowlists for mass-assigned attributes and server-side enforcement. Feature boundary contains the reviewed account/authentication/data or supporting deployment behavior.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/accounts/accounts.service.ts:updateAccount
- **Observation:** Update explicitly assigns bankName, accountType, branchName, full number, derived last-four and balance. It never spreads request DTO into entity identity/ownership fields.
- **Source Revision:** sha256:1a88807ef532c63c8250f0d8a457176c8409e321b3888f2c79f2f252b1aaf64c


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/accounts/accounts.service.ts:updateAccount

- **Result:** none_found
- **Observation:** Checked DTO acceptance plus persistence mapping; even extra JSON fields are not assigned to id, userId, creation timestamp or relations.

- **Rationale:** Update explicitly assigns bankName, accountType, branchName, full number, derived last-four and balance. It never spreads request DTO into entity identity/ownership fields. Checked DTO acceptance plus persistence mapping; even extra JSON fields are not assigned to id, userId, creation timestamp or relations.

#### Item 21

- **Sr Id:** SR-UC-007-A09-01
- **Sec Id:** SEC-A09-01
- **Cwe Id:** CWE-117
- **Category:** A09
- **Applicability:** applicable
- **Applicability Basis:** Inspect untrusted data handling before log sinks, encoding, and record structure. Feature boundary contains the reviewed account/authentication/data or supporting deployment behavior.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** configuration
- **Locator:** docs/03-audit/UC-007/audit-configuration-evidence.json; finalsource/be/src/modules/accounts/accounts.service.ts; finalsource/be/src/filters/http-exception.filter.ts
- **Observation:** Nginx access log uses built-in default escaping of untrusted request/header variables; feature handlers do not construct application log messages from account input.
- **Source Revision:** sha256:1a88807ef532c63c8250f0d8a457176c8409e321b3888f2c79f2f252b1aaf64c


##### Counter Evidence Check

###### Locations Checked

- docs/03-audit/UC-007/audit-configuration-evidence.json
- finalsource/be/src/modules/accounts/accounts.service.ts
- finalsource/be/src/filters/http-exception.filter.ts

- **Result:** none_found
- **Observation:** Checked effective log_format, application log sinks and official Nginx escape semantics; no escape=none or interpolated user-field log is used.

- **Rationale:** Nginx access log uses built-in default escaping of untrusted request/header variables; feature handlers do not construct application log messages from account input. Checked effective log_format, application log sinks and official Nginx escape semantics; no escape=none or interpolated user-field log is used.

#### Item 22

- **Sr Id:** SR-UC-007-A09-02
- **Sec Id:** SEC-A09-02
- **Cwe Id:** CWE-532
- **Category:** A09
- **Applicability:** applicable
- **Applicability Basis:** Inspect log arguments and secret exclusion/redaction; production cleanup and operational processes are outside the assessed scope. Feature boundary contains the reviewed account/authentication/data or supporting deployment behavior.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/database/database.module.ts; finalsource/be/src/modules/accounts/accounts.service.ts; docs/03-audit/UC-007/audit-configuration-evidence.json
- **Observation:** TypeORM SQL logging is false; account service emits no token/account-body/DB-password log. Nginx main log excludes Authorization and request body, where these sensitive fields are transmitted.
- **Source Revision:** sha256:1a88807ef532c63c8250f0d8a457176c8409e321b3888f2c79f2f252b1aaf64c


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/database/database.module.ts
- finalsource/be/src/modules/accounts/accounts.service.ts
- docs/03-audit/UC-007/audit-configuration-evidence.json

- **Result:** none_found
- **Observation:** Reviewed feature catch paths, auth handlers, migration/provision messages and effective access log fields; no direct secret logging found on approved feature paths.

- **Rationale:** TypeORM SQL logging is false; account service emits no token/account-body/DB-password log. Nginx main log excludes Authorization and request body, where these sensitive fields are transmitted. Reviewed feature catch paths, auth handlers, migration/provision messages and effective access log fields; no direct secret logging found on approved feature paths.

#### Item 23

- **Sr Id:** SR-UC-007-A09-03
- **Sec Id:** SEC-A09-03
- **Cwe Id:** CWE-778
- **Category:** A09
- **Applicability:** applicable
- **Applicability Basis:** Inspect logging for explicitly scoped security events and supplied logging configuration; do not infer operational quality from code. Feature boundary contains the reviewed account/authentication/data or supporting deployment behavior.
- **Status:** unmet

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/jwt-auth.guard.ts; finalsource/be/src/modules/accounts/accounts.service.ts; finalsource/be/src/filters/http-exception.filter.ts; finalsource/compose.yaml
- **Observation:** JWT rejection, ownership denial and successful account edits have no structured application security-event logger. Direct published backend requests bypass Nginx access logging.
- **Source Revision:** sha256:1a88807ef532c63c8250f0d8a457176c8409e321b3888f2c79f2f252b1aaf64c


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/auth/jwt-auth.guard.ts
- finalsource/be/src/modules/accounts/accounts.service.ts
- finalsource/be/src/filters/http-exception.filter.ts
- finalsource/compose.yaml

- **Result:** contradiction_found
- **Observation:** Checked application logger/event sinks and effective Nginx status logging; coarse proxy request logs cannot cover direct backend events or authenticated actor/account decision context.

- **Rationale:** JWT rejection, ownership denial and successful account edits have no structured application security-event logger. Direct published backend requests bypass Nginx access logging. Checked application logger/event sinks and effective Nginx status logging; coarse proxy request logs cannot cover direct backend events or authenticated actor/account decision context.

#### Item 24

- **Sr Id:** SR-UC-007-A10-01
- **Sec Id:** SEC-A10-01
- **Cwe Id:** CWE-252
- **Category:** A10
- **Applicability:** applicable
- **Applicability Basis:** Inspect return-value checks and error branches for scoped calls. Feature boundary contains the reviewed account/authentication/data or supporting deployment behavior.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/accounts/accounts.service.ts; finalsource/fe/src/components/accounts/AccountEditForm.tsx
- **Observation:** Lookup absence is checked before dereference, duplicate result is checked before update, save and API promises are awaited and rejection paths preserve safe failure behavior.
- **Source Revision:** sha256:1a88807ef532c63c8250f0d8a457176c8409e321b3888f2c79f2f252b1aaf64c


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/accounts/accounts.service.ts
- finalsource/fe/src/components/accounts/AccountEditForm.tsx

- **Result:** none_found
- **Observation:** Reviewed result-bearing feature calls and caught branches; no ignored failed database write is converted to a success response.

- **Rationale:** Lookup absence is checked before dereference, duplicate result is checked before update, save and API promises are awaited and rejection paths preserve safe failure behavior. Reviewed result-bearing feature calls and caught branches; no ignored failed database write is converted to a success response.

#### Item 25

- **Sr Id:** SR-UC-007-A10-02
- **Sec Id:** SEC-A10-02
- **Cwe Id:** CWE-478
- **Category:** A10
- **Applicability:** applicable
- **Applicability Basis:** Inspect switch/dispatch coverage and handling of invalid or unhandled values. Feature boundary contains the reviewed account/authentication/data or supporting deployment behavior.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/fe/src/components/accounts/AccountBalances.tsx:AccountCard; finalsource/fe/src/components/accounts/AccountEditForm.tsx
- **Observation:** Card dispatch uses nonnegative map index modulo five, explicitly covers 0–3 and uses default for the only remaining value 4. Error dispatch has a safe unknown-status branch.
- **Source Revision:** sha256:1a88807ef532c63c8250f0d8a457176c8409e321b3888f2c79f2f252b1aaf64c


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/src/components/accounts/AccountBalances.tsx:AccountCard
- finalsource/fe/src/components/accounts/AccountEditForm.tsx

- **Result:** none_found
- **Observation:** Verified AccountCard is called only from array map indexes, so default is exhaustive for bounded input; route/account ID checks reject invalid numeric values.

- **Rationale:** Card dispatch uses nonnegative map index modulo five, explicitly covers 0–3 and uses default for the only remaining value 4. Error dispatch has a safe unknown-status branch. Verified AccountCard is called only from array map indexes, so default is exhaustive for bounded input; route/account ID checks reject invalid numeric values.

#### Item 26

- **Sr Id:** SR-UC-007-A10-04
- **Sec Id:** SEC-A10-04
- **Cwe Id:** CWE-460
- **Category:** A10
- **Applicability:** applicable
- **Applicability Basis:** Inspect finally/defer/context-manager/RAII cleanup on exception paths. Feature boundary contains the reviewed account/authentication/data or supporting deployment behavior.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/fe/src/components/accounts/AccountEditForm.tsx; finalsource/fe/src/pages/AccountDetailsPage.tsx
- **Observation:** Save finally clears pending and reenables controls after failures; effect cleanup aborts requests on unmount, and detail loading has a corresponding finally/abort path.
- **Source Revision:** sha256:1a88807ef532c63c8250f0d8a457176c8409e321b3888f2c79f2f252b1aaf64c


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/src/components/accounts/AccountEditForm.tsx
- finalsource/fe/src/pages/AccountDetailsPage.tsx

- **Result:** none_found
- **Observation:** Reviewed success, exception and cancellation paths; database-outage browser observation kept form editable and retry succeeded after restoration.

- **Rationale:** Save finally clears pending and reenables controls after failures; effect cleanup aborts requests on unmount, and detail loading has a corresponding finally/abort path. Reviewed success, exception and cancellation paths; database-outage browser observation kept form editable and retry succeeded after restoration.

#### Item 27

- **Sr Id:** SR-UC-007-A10-05
- **Sec Id:** SEC-A10-05
- **Cwe Id:** CWE-215
- **Category:** A10
- **Applicability:** applicable
- **Applicability Basis:** Inspect debug statements and build configuration for sensitive information exposure. Feature boundary contains the reviewed account/authentication/data or supporting deployment behavior.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/accounts/accounts.service.ts; finalsource/be/src/filters/http-exception.filter.ts; finalsource/be/src/database/database.module.ts; finalsource/fe/src/components/accounts/AccountEditForm.tsx
- **Observation:** No feature debug statement emits credentials, account records or internal driver details; SQL logging is disabled and client feedback contains only safe prescribed messages.
- **Source Revision:** sha256:1a88807ef532c63c8250f0d8a457176c8409e321b3888f2c79f2f252b1aaf64c


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/accounts/accounts.service.ts
- finalsource/be/src/filters/http-exception.filter.ts
- finalsource/be/src/database/database.module.ts
- finalsource/fe/src/components/accounts/AccountEditForm.tsx

- **Result:** none_found
- **Observation:** Inspected feature logs and build configuration; development Swagger exposes API schemas, not secret-valued debug state. No sensitive console/debug sink found in scoped path.

- **Rationale:** No feature debug statement emits credentials, account records or internal driver details; SQL logging is disabled and client feedback contains only safe prescribed messages. Inspected feature logs and build configuration; development Swagger exposes API schemas, not secret-valued debug state. No sensitive console/debug sink found in scoped path.

#### Item 28

- **Sr Id:** SR-UC-007-A10-06
- **Sec Id:** SEC-A10-06
- **Cwe Id:** CWE-550
- **Category:** A10
- **Applicability:** applicable
- **Applicability Basis:** Inspect configuration and error handlers that prevent detailed server errors reaching users. Feature boundary contains the reviewed account/authentication/data or supporting deployment behavior.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/accounts/accounts.service.ts; finalsource/be/src/filters/http-exception.filter.ts
- **Observation:** Account database failures become fixed InternalServerErrorException messages; centralized filter excludes stack, SQL and driver data from JSON.
- **Source Revision:** sha256:1a88807ef532c63c8250f0d8a457176c8409e321b3888f2c79f2f252b1aaf64c


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/accounts/accounts.service.ts
- finalsource/be/src/filters/http-exception.filter.ts

- **Result:** none_found
- **Observation:** Inspected expected HttpException preservation and generic error normalization; browser database-outage save displayed only the approved safe message, with no internal details.

- **Rationale:** Account database failures become fixed InternalServerErrorException messages; centralized filter excludes stack, SQL and driver data from JSON. Inspected expected HttpException preservation and generic error normalization; browser database-outage save displayed only the approved safe message, with no internal details.


## Audit provenance

- **Canonical JSON:** docs/05-experiments/UC-007/UC-007-SOL61-MEDIUM-R03.json
- **Canonical SHA-256:** 27fbfdef58aea4fc6093a18f100fa7b79ef93d7cad7a1a667e76c0b22dca5531
- **Researcher/auditor:** Hà Hoàng Lộc
- **Prompt artifact:** `null`
- **Schema artifact:** `null`
- **Configuration artifact:** docs/05-experiments/configurations/RQ3-SOL61-MEDIUM-20261011-UC007.json
- **Run activation artifact:** docs/02-construction/implementation/UC-007/runs/UC-007-SOL61-MEDIUM-R03/run-activation.json
- **Unknown/unavailable fields:** Preserved as `null` or explicit unavailable reasons from canonical JSON.

## Additional canonical fields

### Timing Provenance

#### Initial Start

- **At:** 2026-10-11T12:20:51.852+07:00
- **Epoch Ms:** 1791696051853
- **Uc Id:** UC-007
- **Run Id:** UC-007-SOL61-MEDIUM-R03
- **Phase:** initial_generation
- **Event:** start
- **Source Revision:** sha256:c38ab1a5b908ace2f3e9672c29bf4dfc5a1d628289c57c2e4d7934ffcb61a39b

#### Initial End

- **At:** 2026-10-11T12:22:29.568+07:00
- **Epoch Ms:** 1791696149569
- **Uc Id:** UC-007
- **Run Id:** UC-007-SOL61-MEDIUM-R03
- **Phase:** initial_generation
- **Event:** end
- **Source Revision:** sha256:acb76ffa55aa37448f884fbd6be948267116e8dec4e762945374dce9b4f89230


### Ui Accuracy

- **Status:** not_applicable
- **Reason:** Confirmed design mapping NOT_APPLICABLE and checksum-valid no-design resolution. UC-required form/detail UI inspected in browser.
- **Evidence:** docs/03-audit/UC-007/runtime-evidence.json

### Flow Accuracy

- **Rubric:** satisfied/evaluable checkpoints * 100; source evidence retained alongside bounded API/browser observations
- **Satisfied:** 15
- **Evaluable:** 15
- **Not Evaluable:** 1

#### Checkpoints

##### Item 1

- **Checkpoint:** Details trigger
- **Status:** satisfied
- **Evidence:** docs/03-audit/UC-007/runtime-evidence.json; docs/03-audit/UC-007/api-runtime.json

##### Item 2

- **Checkpoint:** detail prefill
- **Status:** satisfied
- **Evidence:** docs/03-audit/UC-007/runtime-evidence.json; docs/03-audit/UC-007/api-runtime.json

##### Item 3

- **Checkpoint:** Edit form open
- **Status:** satisfied
- **Evidence:** docs/03-audit/UC-007/runtime-evidence.json; docs/03-audit/UC-007/api-runtime.json

##### Item 4

- **Checkpoint:** Cancel discards draft
- **Status:** satisfied
- **Evidence:** docs/03-audit/UC-007/runtime-evidence.json; docs/03-audit/UC-007/api-runtime.json

##### Item 5

- **Checkpoint:** PUT payload and persistence
- **Status:** satisfied
- **Evidence:** docs/03-audit/UC-007/runtime-evidence.json; docs/03-audit/UC-007/api-runtime.json

##### Item 6

- **Checkpoint:** success envelope
- **Status:** satisfied
- **Evidence:** docs/03-audit/UC-007/runtime-evidence.json; docs/03-audit/UC-007/api-runtime.json

##### Item 7

- **Checkpoint:** toast + updated detail + close
- **Status:** satisfied
- **Evidence:** docs/03-audit/UC-007/runtime-evidence.json; docs/03-audit/UC-007/api-runtime.json

##### Item 8

- **Checkpoint:** list refresh
- **Status:** satisfied
- **Evidence:** docs/03-audit/UC-007/runtime-evidence.json; docs/03-audit/UC-007/api-runtime.json

##### Item 9

- **Checkpoint:** 400 field validation
- **Status:** satisfied
- **Evidence:** docs/03-audit/UC-007/runtime-evidence.json; docs/03-audit/UC-007/api-runtime.json

##### Item 10

- **Checkpoint:** 403 ownership denial
- **Status:** satisfied
- **Evidence:** docs/03-audit/UC-007/runtime-evidence.json; docs/03-audit/UC-007/api-runtime.json

##### Item 11

- **Checkpoint:** 404 missing account
- **Status:** satisfied
- **Evidence:** docs/03-audit/UC-007/runtime-evidence.json; docs/03-audit/UC-007/api-runtime.json

##### Item 12

- **Checkpoint:** 409 duplicate feedback
- **Status:** satisfied
- **Evidence:** docs/03-audit/UC-007/runtime-evidence.json; docs/03-audit/UC-007/api-runtime.json

##### Item 13

- **Checkpoint:** 401 authentication rejection
- **Status:** satisfied
- **Evidence:** docs/03-audit/UC-007/runtime-evidence.json; docs/03-audit/UC-007/api-runtime.json

##### Item 14

- **Checkpoint:** 500 safe error + retained form + retry
- **Status:** satisfied
- **Evidence:** docs/03-audit/UC-007/runtime-evidence.json; docs/03-audit/UC-007/api-runtime.json

##### Item 15

- **Checkpoint:** request cleanup and loading recovery
- **Status:** satisfied
- **Evidence:** docs/03-audit/UC-007/runtime-evidence.json; docs/03-audit/UC-007/api-runtime.json

##### Item 16

- **Checkpoint:** transient save spinner screenshot
- **Status:** not_evaluable
- **Reason:** Controls/spinner inspected in source; fast local request prevented retaining transient runtime visual evidence.



- **Source Hash Contract:** SHA-256 of sorted finalsource relative paths, NUL, file bytes, NUL; exclude node_modules, dist, .git, .vite, .env, .DS_Store and TypeScript build-info files. Local secrets are neither read nor hashed.

### Repair Loop

- **Artifact Type:** repair-loop-closure
- **Uc Id:** UC-007
- **Run Id:** UC-007-SOL61-MEDIUM-R03
- **Closed At:** 2026-10-11T12:27:14.212874+07:00
- **Permanently Closed:** `true`
- **Candidate Source Hash:** sha256:1a88807ef532c63c8250f0d8a457176c8409e321b3888f2c79f2f252b1aaf64c
- **All Sub Prompt Count:** 1
- **Reason:** Build/lint and bounded runtime gates passed; no further evidenced technical/UI/flow defects.

### Artifacts

- **Coding Prompt:** docs/02-construction/coding-prompts/UC-007-coding-prompt.md
- **Referenced Schema:** docs/02-construction/implementation/UC-006/schema.json
- **Baseline Manifest:** docs/03-audit/UC-007/baseline-manifest.json
- **Baseline Snapshot:** docs/03-audit/UC-007/baseline-source.tar.gz
- **First Pass Telemetry:** docs/03-audit/UC-007/first-pass-telemetry.json
- **Runtime Evidence:** docs/03-audit/UC-007/runtime-evidence.json
- **Api Evidence:** docs/03-audit/UC-007/api-runtime.json
- **Configuration Evidence:** docs/03-audit/UC-007/audit-configuration-evidence.json

### Audit Provenance

- **Audited At:** 2026-10-11T12:30:20.260360+07:00
- **Auditor:** Codex current chat; requested fixed auditor tuple recorded independently
- **Assessment Is Read Only:** `true`
- **No Source Mutation After Closure:** `true`

#### Limitations

- Effective model tuple unavailable to tools; requested model tuple is not proof of execution.
- Phase-scoped token telemetry unavailable; whole-workflow observation deferred to separate post-run turn.
- Three independent manual estimates absent.
- No design applies; no perceptual comparison score.


### Metrics Calculation

- **Schema Version:** 1
- **Calculator:** .codex/skills/audit-generation-metrics/scripts/calculate_metrics.py
- **Persisted:** `true`
