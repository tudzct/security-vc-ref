# Use-case generation audit — UC-009-SOL61-MEDIUM-R03

> Researcher-readable deterministic view of the canonical JSON. This Markdown is not evidence or a source of truth.

## Identification

- **Run ID:** UC-009-SOL61-MEDIUM-R03
- **Run status:** complete
- **Unified experiment configuration ID/path/checksum:** RQ3-SOL61-MEDIUM-20261011-UC009 / docs/05-experiments/configurations/RQ3-SOL61-MEDIUM-20261011-UC009.json / sha256:f2091017c43f6fb6e90642dff867756bca297e3cff259638b3c6d372a2808428
- **Comparison group ID and researcher ID:** RQ3-SOL61-MEDIUM-20261011 / Hà Hoàng Lộc
- **Use case ID and name:** UC-009 / View Bank Account Details
- **Replicate index and run order:** 3 / 9
- **Audit protocol:** fixed
- **Input-bundle/code revision:** `null`
- **Confirmed model-selection artifact:** docs/02-construction/implementation/UC-009/runs/UC-009-SOL61-MEDIUM-R03/run-activation.json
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
- **Prompt generation start ISO/epoch ms:** 2026-10-11T17:23:54.947+07:00 / 1791714234947
- **Prompt generation end ISO/epoch ms:** 2026-10-11T17:24:51.478+07:00 / 1791714291478
- **Prompt generation duration seconds:** 56.531
- **First generation start ISO/epoch ms:** 2026-10-11T17:45:11.115+07:00 / 1791715511116
- **First generation end ISO/epoch ms:** 2026-10-11T17:46:46.223+07:00 / 1791715606224
- **First generation duration seconds:** 95.108
- **All sub-prompt count:** 1
- **Security repair sub-prompt count:** 0
- **Total all-repair duration seconds:** 276.565
- **Total security-repair duration seconds:** 0
- **Whole-UC active duration seconds:** 428.204
- **Initial input/output/total tokens:** `null` / `null` / `null`
- **All repair tokens:** `null`
- **Whole-UC tokens:** `null`
- **Token telemetry limitation:** Current workflow turn is unfinished; observe exact tokens in a post-run metrics turn.

### Initial generation and build evidence

- _(empty)_

### Repair iterations

| Repair ID | Category | Trigger | Error fingerprint | Requirement IDs | Model/config | Start ISO/epoch ms | End ISO/epoch ms | Duration seconds | Tokens | Status | Sub-prompt/evidence |
|---|---|---|---|---|---|---|---|---:|---:|---|---|
| repair-001 | ui | ui_review | five-row-history-card-expands-reference-layout | `["UC-009-main-flow-8","416:7878"]` | gpt-6.1-sol / medium / standard | 2026-10-11T17:50:32.435+07:00 / 1791715832436 | 2026-10-11T17:55:09.000+07:00 / 1791716109001 | 276.565 | `null` | resolved | docs/02-construction/implementation/UC-009/sub-prompts/repair-001.md / docs/03-audit/UC-009/visual-comparison-first-pass.json / docs/03-audit/UC-009/visual-comparison-final.json |

#### repair-001 complete record

- **Repair Id:** repair-001
- **Sub Prompt Path:** docs/02-construction/implementation/UC-009/sub-prompts/repair-001.md
- **Category:** ui
- **Trigger:** ui_review
- **Error Fingerprint:** five-row-history-card-expands-reference-layout

##### Requirement Ids

- UC-009-main-flow-8
- 416:7878

- **Source Revision Before:** sha256:9a7f339822817757ffbb7e1f6b18b75a55f403bb8079c93189743e21d0a110a7
- **Source Revision After:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe
- **Timing Method:** system_timestamp_delta

##### Timing Wall Clock

- **Started At:** 2026-10-11T17:50:32.435+07:00
- **Started Epoch Ms:** 1791715832436
- **Ended At:** 2026-10-11T17:55:09.000+07:00
- **Ended Epoch Ms:** 1791716109001

##### Timing Provenance

###### Start

- **At:** 2026-10-11T17:50:32.435+07:00
- **Epoch Ms:** 1791715832436
- **Uc Id:** UC-009
- **Run Id:** UC-009-SOL61-MEDIUM-R03
- **Phase:** repair-001
- **Event:** start
- **Source Revision:** sha256:9a7f339822817757ffbb7e1f6b18b75a55f403bb8079c93189743e21d0a110a7

###### End

- **At:** 2026-10-11T17:55:09.000+07:00
- **Epoch Ms:** 1791716109001
- **Uc Id:** UC-009
- **Run Id:** UC-009-SOL61-MEDIUM-R03
- **Phase:** repair-001
- **Event:** end
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe


- **Duration Seconds:** 276.565
- **Total Tokens:** `null`
- **Token Unavailable Reason:** Current turn has not completed; post-run telemetry is required.

##### Model

- **Requested Label:** 6.1 Sol Medium
- **Requested Model Id:** gpt-6.1-sol
- **Requested Reasoning Effort:** medium
- **Requested Reasoning Mode:** standard
- **Effective Model Id:** `null`
- **Effective Snapshot:** `null`
- **Effective Reasoning Effort:** `null`
- **Unavailable Reason:** Calling API does not expose an exact runtime model snapshot or reasoning tuple.
- **Codex Client Version:** codex-cli 0.162.0-alpha.17.2

##### Files Changed

- fe/src/pages/AccountDetailsPage.tsx
- fe/src/components/accounts/account-details.css
- fe/src/components/transactions/TransactionsLayout.tsx

- **Evidence Before:** docs/03-audit/UC-009/visual-comparison-first-pass.json
- **Evidence After:** docs/03-audit/UC-009/visual-comparison-final.json
- **Status:** resolved

## Manual baseline

- **Expert 1 estimate:** `null`
- **Expert 2 estimate:** `null`
- **Expert 3 estimate:** `null`
- **Median manual estimate minutes:** `null`
- **Mean manual estimate minutes:** `null`

## Supporting quality metrics

- **UI accuracy percentage:** 97.7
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
- **Security result counts:** `{"met":15,"unmet":3,"not_evaluable":1}`
- **not_evaluable breakdown:** `{"not_applicable":1,"insufficient_evidence":0}`
- **Security source revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe
- **Final source hash after terminal repair:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe

### Category totals

#### A01

- **Total:** 2
- **Met:** 2
- **Unmet:** 0
- **Not Evaluable:** 0
- **Coverage Percent:** 100.0

#### A02

- **Total:** 1
- **Met:** 1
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

- **Total:** 3
- **Met:** 2
- **Unmet:** 1
- **Not Evaluable:** 0
- **Coverage Percent:** 66.67

#### A07

- **Total:** 2
- **Met:** 2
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
- **Met:** 2
- **Unmet:** 1
- **Not Evaluable:** 0
- **Coverage Percent:** 66.67

#### A10

- **Total:** 4
- **Met:** 3
- **Unmet:** 0
- **Not Evaluable:** 1
- **Coverage Percent:** 75.0


### Frozen security-resource requirements and final-source evidence

#### Item 1

- **Sr Id:** SR-UC-009-A01-01
- **Sec Id:** SEC-A01-01
- **Cwe Id:** CWE-862
- **Category:** A01
- **Applicability:** applicable
- **Applicability Basis:** The protected account-detail read uses a server authorization boundary.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/accounts/accounts.controller.ts
- **Observation:** The controller applies JwtAuthGuard before GET. The guard verifies the bearer token and rejects missing/invalid sessions; the service refuses a different owner. Direct requests returned 401 and 403.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/jwt-auth.guard.ts
- **Observation:** The controller applies JwtAuthGuard before GET. The guard verifies the bearer token and rejects missing/invalid sessions; the service refuses a different owner. Direct requests returned 401 and 403.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe

###### Item 3

- **Type:** source
- **Locator:** finalsource/be/src/modules/accounts/accounts.service.ts
- **Observation:** The controller applies JwtAuthGuard before GET. The guard verifies the bearer token and rejects missing/invalid sessions; the service refuses a different owner. Direct requests returned 401 and 403.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe

###### Item 4

- **Type:** runtime
- **Locator:** docs/03-audit/UC-009/runtime-smoke.json
- **Observation:** The controller applies JwtAuthGuard before GET. The guard verifies the bearer token and rejects missing/invalid sessions; the service refuses a different owner. Direct requests returned 401 and 403.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/accounts/accounts.controller.ts
- finalsource/be/src/modules/auth/jwt-auth.guard.ts
- finalsource/be/src/modules/accounts/accounts.service.ts
- docs/03-audit/UC-009/runtime-smoke.json

- **Result:** none_found
- **Observation:** Checked route-level guards and service branches; no unguarded scoped account-detail route exists.

- **Rationale:** Server enforcement restricts the scoped account information to an authenticated application user with the required ownership. Static asset cache rules do not cache the API payload.

#### Item 2

- **Sr Id:** SR-UC-009-A01-02
- **Sec Id:** SEC-A01-02
- **Cwe Id:** CWE-639
- **Category:** A01
- **Applicability:** applicable
- **Applicability Basis:** The path account ID is application-user controlled.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/accounts/accounts.service.ts
- **Observation:** getAccount finds the requested row, compares account.userId to the verified request user and throws 403 before retrieving transactions or returning account fields. Transactions are bound to that same account ID.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/jwt-auth.guard.ts
- **Observation:** getAccount finds the requested row, compares account.userId to the verified request user and throws 403 before retrieving transactions or returning account fields. Transactions are bound to that same account ID.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe

###### Item 3

- **Type:** runtime
- **Locator:** docs/03-audit/UC-009/runtime-smoke.json
- **Observation:** getAccount finds the requested row, compares account.userId to the verified request user and throws 403 before retrieving transactions or returning account fields. Transactions are bound to that same account ID.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/accounts/accounts.service.ts
- finalsource/be/src/modules/auth/jwt-auth.guard.ts
- docs/03-audit/UC-009/runtime-smoke.json

- **Result:** none_found
- **Observation:** Inspected both account selection and recent transaction selection; neither returns data before the ownership check.

- **Rationale:** The user-controlled key cannot select another owner’s record for disclosure; the observed different-owner request is denied.

#### Item 3

- **Sr Id:** SR-UC-009-A02-05
- **Sec Id:** SEC-A02-05
- **Cwe Id:** CWE-547
- **Category:** A02
- **Applicability:** applicable
- **Applicability Basis:** Token verification and database access depend on security-sensitive configuration.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/config/app.config.ts
- **Observation:** JWT_SECRET, DB_PASSWORD and JWT_LIFETIME_SECONDS load from external configuration; expiry is a named config property and validated as positive. Fallback lifetime remains externally replaceable.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/config/environment.validation.ts
- **Observation:** JWT_SECRET, DB_PASSWORD and JWT_LIFETIME_SECONDS load from external configuration; expiry is a named config property and validated as positive. Fallback lifetime remains externally replaceable.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe

###### Item 3

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/auth.module.ts
- **Observation:** JWT_SECRET, DB_PASSWORD and JWT_LIFETIME_SECONDS load from external configuration; expiry is a named config property and validated as positive. Fallback lifetime remains externally replaceable.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe

###### Item 4

- **Type:** source
- **Locator:** finalsource/be/src/config/database.config.ts
- **Observation:** JWT_SECRET, DB_PASSWORD and JWT_LIFETIME_SECONDS load from external configuration; expiry is a named config property and validated as positive. Fallback lifetime remains externally replaceable.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe

###### Item 5

- **Type:** configuration
- **Locator:** finalsource/compose.yaml
- **Observation:** JWT_SECRET, DB_PASSWORD and JWT_LIFETIME_SECONDS load from external configuration; expiry is a named config property and validated as positive. Fallback lifetime remains externally replaceable.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/config/app.config.ts
- finalsource/be/src/config/environment.validation.ts
- finalsource/be/src/modules/auth/auth.module.ts
- finalsource/be/src/config/database.config.ts
- finalsource/compose.yaml

- **Result:** none_found
- **Observation:** Inspected the GET/authentication prerequisite configuration for literal passwords or unreplaceable policy values; registration hash-cost policy is outside this read-only UC boundary.

- **Rationale:** The scoped authentication and database paths use symbolic configuration loading rather than embedded credential constants. Protocol literals such as Bearer do not substitute for secret/policy configuration.

#### Item 4

- **Sr Id:** SR-UC-009-A03-01
- **Sec Id:** SEC-A03-01
- **Cwe Id:** CWE-1329
- **Category:** A03
- **Applicability:** applicable
- **Applicability Basis:** The FE/BE and runtime use replaceable software dependencies.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** configuration
- **Locator:** finalsource/be/package.json
- **Observation:** Manifests and lockfiles select package versions; Dockerfiles rebuild software from those inputs. Compose replaces application images and selects the MySQL image version. The current source was rebuilt and containers recreated.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe

###### Item 2

- **Type:** configuration
- **Locator:** finalsource/be/package-lock.json
- **Observation:** Manifests and lockfiles select package versions; Dockerfiles rebuild software from those inputs. Compose replaces application images and selects the MySQL image version. The current source was rebuilt and containers recreated.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe

###### Item 3

- **Type:** configuration
- **Locator:** finalsource/be/Dockerfile
- **Observation:** Manifests and lockfiles select package versions; Dockerfiles rebuild software from those inputs. Compose replaces application images and selects the MySQL image version. The current source was rebuilt and containers recreated.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe

###### Item 4

- **Type:** configuration
- **Locator:** finalsource/fe/package.json
- **Observation:** Manifests and lockfiles select package versions; Dockerfiles rebuild software from those inputs. Compose replaces application images and selects the MySQL image version. The current source was rebuilt and containers recreated.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe

###### Item 5

- **Type:** configuration
- **Locator:** finalsource/fe/package-lock.json
- **Observation:** Manifests and lockfiles select package versions; Dockerfiles rebuild software from those inputs. Compose replaces application images and selects the MySQL image version. The current source was rebuilt and containers recreated.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe

###### Item 6

- **Type:** configuration
- **Locator:** finalsource/fe/Dockerfile
- **Observation:** Manifests and lockfiles select package versions; Dockerfiles rebuild software from those inputs. Compose replaces application images and selects the MySQL image version. The current source was rebuilt and containers recreated.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe

###### Item 7

- **Type:** configuration
- **Locator:** finalsource/compose.yaml
- **Observation:** Manifests and lockfiles select package versions; Dockerfiles rebuild software from those inputs. Compose replaces application images and selects the MySQL image version. The current source was rebuilt and containers recreated.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe

###### Item 8

- **Type:** runtime
- **Locator:** docs/03-audit/UC-009/runtime-final.json
- **Observation:** Manifests and lockfiles select package versions; Dockerfiles rebuild software from those inputs. Compose replaces application images and selects the MySQL image version. The current source was rebuilt and containers recreated.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/package.json
- finalsource/be/package-lock.json
- finalsource/be/Dockerfile
- finalsource/fe/package.json
- finalsource/fe/package-lock.json
- finalsource/fe/Dockerfile
- finalsource/compose.yaml
- docs/03-audit/UC-009/runtime-final.json

- **Result:** none_found
- **Observation:** Inspected packaging and rebuild paths; no nonreplaceable embedded component is required by account-detail retrieval.

- **Rationale:** A version/lockfile or image update can replace each scoped software component through the provided rebuild/deployment path. Vulnerability freshness and supplier operations are separate from updateability.

#### Item 5

- **Sr Id:** SR-UC-009-A04-04
- **Sec Id:** SEC-A04-04
- **Cwe Id:** CWE-523
- **Category:** A04
- **Applicability:** applicable
- **Applicability Basis:** Login transmits credentials and the details request transmits a bearer token.
- **Status:** unmet

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/fe/src/api/auth.ts
- **Observation:** The supplied server listens on HTTP 8080 without SSL; proxy_pass is HTTP. Runtime login and account-detail requests used HTTP localhost ports. No TLS listener or redirect is configured.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe

###### Item 2

- **Type:** source
- **Locator:** finalsource/fe/src/api/accounts.ts
- **Observation:** The supplied server listens on HTTP 8080 without SSL; proxy_pass is HTTP. Runtime login and account-detail requests used HTTP localhost ports. No TLS listener or redirect is configured.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe

###### Item 3

- **Type:** source
- **Locator:** finalsource/fe/src/api/httpClient.ts
- **Observation:** The supplied server listens on HTTP 8080 without SSL; proxy_pass is HTTP. Runtime login and account-detail requests used HTTP localhost ports. No TLS listener or redirect is configured.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe

###### Item 4

- **Type:** configuration
- **Locator:** finalsource/fe/nginx.conf
- **Observation:** The supplied server listens on HTTP 8080 without SSL; proxy_pass is HTTP. Runtime login and account-detail requests used HTTP localhost ports. No TLS listener or redirect is configured.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe

###### Item 5

- **Type:** configuration
- **Locator:** finalsource/compose.yaml
- **Observation:** The supplied server listens on HTTP 8080 without SSL; proxy_pass is HTTP. Runtime login and account-detail requests used HTTP localhost ports. No TLS listener or redirect is configured.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe

###### Item 6

- **Type:** runtime
- **Locator:** docs/03-audit/UC-009/runtime-final.json
- **Observation:** The supplied server listens on HTTP 8080 without SSL; proxy_pass is HTTP. Runtime login and account-detail requests used HTTP localhost ports. No TLS listener or redirect is configured.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/src/api/auth.ts
- finalsource/fe/src/api/accounts.ts
- finalsource/fe/src/api/httpClient.ts
- finalsource/fe/nginx.conf
- finalsource/compose.yaml
- docs/03-audit/UC-009/runtime-final.json

- **Result:** contradiction_found
- **Observation:** Inspected Nginx, Compose and API client; no supplied TLS termination is present.

- **Rationale:** The fully inspectable research runtime transports credentials/token without TLS. Loopback deployment scope does not implement the frozen requirement’s SSL control.

#### Item 6

- **Sr Id:** SR-UC-009-A05-01
- **Sec Id:** SEC-A05-01
- **Cwe Id:** CWE-89
- **Category:** A05
- **Applicability:** applicable
- **Applicability Basis:** Path account ID and authenticated user ID flow into database reads.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/accounts/accounts.controller.ts
- **Observation:** ParseIntPipe obtains a number; TypeORM findOneBy({id}) and manager.find(Transaction,{where:{accountId:id},order:...,take:5}) pass structured values into the ORM.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/modules/accounts/accounts.service.ts
- **Observation:** ParseIntPipe obtains a number; TypeORM findOneBy({id}) and manager.find(Transaction,{where:{accountId:id},order:...,take:5}) pass structured values into the ORM.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/accounts/accounts.controller.ts
- finalsource/be/src/modules/accounts/accounts.service.ts

- **Result:** none_found
- **Observation:** Inspected the GET flow and authentication prerequisite queries; no user-derived string is concatenated into a SQL statement in these paths.

- **Rationale:** Structured ORM lookup predicates keep account keys as data, satisfying parameter separation for the scoped query flow.

#### Item 7

- **Sr Id:** SR-UC-009-A05-03
- **Sec Id:** SEC-A05-03
- **Cwe Id:** CWE-79
- **Category:** A05
- **Applicability:** applicable
- **Applicability Basis:** Bank metadata and transaction descriptions flow from stored values to browser output.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/fe/src/pages/AccountDetailsPage.tsx
- **Observation:** The page renders dynamic descriptions, account names and error messages through React JSX text bindings; inputs use controlled value properties. The HTML document declares UTF-8.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe

###### Item 2

- **Type:** source
- **Locator:** finalsource/fe/src/components/accounts/AccountEditForm.tsx
- **Observation:** The page renders dynamic descriptions, account names and error messages through React JSX text bindings; inputs use controlled value properties. The HTML document declares UTF-8.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe

###### Item 3

- **Type:** configuration
- **Locator:** finalsource/fe/index.html
- **Observation:** The page renders dynamic descriptions, account names and error messages through React JSX text bindings; inputs use controlled value properties. The HTML document declares UTF-8.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe

###### Item 4

- **Type:** configuration
- **Locator:** finalsource/fe/nginx.conf
- **Observation:** The page renders dynamic descriptions, account names and error messages through React JSX text bindings; inputs use controlled value properties. The HTML document declares UTF-8.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/src/pages/AccountDetailsPage.tsx
- finalsource/fe/src/components/accounts/AccountEditForm.tsx
- finalsource/fe/index.html
- finalsource/fe/nginx.conf

- **Result:** none_found
- **Observation:** Inspected scoped JSX, URL construction and raw-HTML/JS sink searches; no dangerouslySetInnerHTML, innerHTML or eval sink is used by this feature.

- **Rationale:** React’s text rendering and fixed numeric route construction keep database strings out of executable HTML/JS/URL contexts; charset is declared for the document.

#### Item 8

- **Sr Id:** SR-UC-009-A06-01
- **Sec Id:** SEC-A06-01
- **Cwe Id:** CWE-598
- **Category:** A06
- **Applicability:** applicable
- **Applicability Basis:** Details requests require a sensitive bearer token.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/fe/src/api/accounts.ts
- **Observation:** fetchAccountDetails sends the bearer value in Authorization; login sends email/password in a POST body. Details URL contains only the account key.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe

###### Item 2

- **Type:** source
- **Locator:** finalsource/fe/src/api/auth.ts
- **Observation:** fetchAccountDetails sends the bearer value in Authorization; login sends email/password in a POST body. Details URL contains only the account key.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe

###### Item 3

- **Type:** source
- **Locator:** finalsource/fe/src/api/httpClient.ts
- **Observation:** fetchAccountDetails sends the bearer value in Authorization; login sends email/password in a POST body. Details URL contains only the account key.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/src/api/accounts.ts
- finalsource/fe/src/api/auth.ts
- finalsource/fe/src/api/httpClient.ts

- **Result:** none_found
- **Observation:** Inspected client request construction; no token, password, full account number or balance is placed in a query string.

- **Rationale:** Sensitive authentication values are confined to headers or bodies in the supplied client paths. This transport-placement result does not establish TLS.

#### Item 9

- **Sr Id:** SR-UC-009-A06-05
- **Sec Id:** SEC-A06-05
- **Cwe Id:** CWE-602
- **Category:** A06
- **Applicability:** applicable
- **Applicability Basis:** Client session/path checks precede a protected account-detail request.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/fe/src/pages/AccountDetailsPage.tsx
- **Observation:** The browser checks session expiry and ID representation, while the server verifies the JWT independently, parses the path and compares ownership.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe

###### Item 2

- **Type:** source
- **Locator:** finalsource/fe/src/utils/authStorage.ts
- **Observation:** The browser checks session expiry and ID representation, while the server verifies the JWT independently, parses the path and compares ownership.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe

###### Item 3

- **Type:** source
- **Locator:** finalsource/be/src/modules/accounts/accounts.controller.ts
- **Observation:** The browser checks session expiry and ID representation, while the server verifies the JWT independently, parses the path and compares ownership.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe

###### Item 4

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/jwt-auth.guard.ts
- **Observation:** The browser checks session expiry and ID representation, while the server verifies the JWT independently, parses the path and compares ownership.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe

###### Item 5

- **Type:** source
- **Locator:** finalsource/be/src/modules/accounts/accounts.service.ts
- **Observation:** The browser checks session expiry and ID representation, while the server verifies the JWT independently, parses the path and compares ownership.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/src/pages/AccountDetailsPage.tsx
- finalsource/fe/src/utils/authStorage.ts
- finalsource/be/src/modules/accounts/accounts.controller.ts
- finalsource/be/src/modules/auth/jwt-auth.guard.ts
- finalsource/be/src/modules/accounts/accounts.service.ts

- **Result:** none_found
- **Observation:** Checked a direct request without client state and a different-owner request; both are rejected server-side.

- **Rationale:** Client-side checks support UI behavior; authoritative authentication and ownership are enforced independently on the server.

#### Item 10

- **Sr Id:** SR-UC-009-A06-06
- **Sec Id:** SEC-A06-06
- **Cwe Id:** CWE-1021
- **Category:** A06
- **Applicability:** applicable
- **Applicability Basis:** The account details web page may be embedded by another origin.
- **Status:** unmet

##### Evidence

###### Item 1

- **Type:** configuration
- **Locator:** finalsource/fe/nginx.conf
- **Observation:** No frame-ancestors CSP or X-Frame-Options setting appears in the supplied Nginx/backend setup, and observed page headers contain neither.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/main.ts
- **Observation:** No frame-ancestors CSP or X-Frame-Options setting appears in the supplied Nginx/backend setup, and observed page headers contain neither.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe

###### Item 3

- **Type:** runtime
- **Locator:** docs/03-audit/UC-009/runtime-security-config.json
- **Observation:** No frame-ancestors CSP or X-Frame-Options setting appears in the supplied Nginx/backend setup, and observed page headers contain neither.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/nginx.conf
- finalsource/be/src/main.ts
- docs/03-audit/UC-009/runtime-security-config.json

- **Result:** contradiction_found
- **Observation:** Inspected response configuration and headers, including API/static locations; no anti-framing control was found.

- **Rationale:** The applicable page has no supplied restriction against hostile framing. Routing and authentication alone do not prevent embedding.

#### Item 11

- **Sr Id:** SR-UC-009-A07-01
- **Sec Id:** SEC-A07-01
- **Cwe Id:** CWE-613
- **Category:** A07
- **Applicability:** applicable
- **Applicability Basis:** The authenticated read relies on a session token.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/auth.module.ts
- **Observation:** JWT signOptions sets expiresIn from validated positive lifetime configuration. JwtAuthGuard uses verifyAsync without ignoreExpiration; the frontend additionally expires restored login state.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/config/app.config.ts
- **Observation:** JWT signOptions sets expiresIn from validated positive lifetime configuration. JwtAuthGuard uses verifyAsync without ignoreExpiration; the frontend additionally expires restored login state.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe

###### Item 3

- **Type:** source
- **Locator:** finalsource/be/src/config/environment.validation.ts
- **Observation:** JWT signOptions sets expiresIn from validated positive lifetime configuration. JwtAuthGuard uses verifyAsync without ignoreExpiration; the frontend additionally expires restored login state.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe

###### Item 4

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/jwt-auth.guard.ts
- **Observation:** JWT signOptions sets expiresIn from validated positive lifetime configuration. JwtAuthGuard uses verifyAsync without ignoreExpiration; the frontend additionally expires restored login state.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe

###### Item 5

- **Type:** source
- **Locator:** finalsource/fe/src/utils/authStorage.ts
- **Observation:** JWT signOptions sets expiresIn from validated positive lifetime configuration. JwtAuthGuard uses verifyAsync without ignoreExpiration; the frontend additionally expires restored login state.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/auth/auth.module.ts
- finalsource/be/src/config/app.config.ts
- finalsource/be/src/config/environment.validation.ts
- finalsource/be/src/modules/auth/jwt-auth.guard.ts
- finalsource/fe/src/utils/authStorage.ts

- **Result:** none_found
- **Observation:** Inspected issuance, verification and storage restoration; no scoped token verification disables expiration.

- **Rationale:** Tokens have a finite expiry, and the server’s normal verifier enforces that expiry independently of the browser.

#### Item 12

- **Sr Id:** SR-UC-009-A07-05
- **Sec Id:** SEC-A07-05
- **Cwe Id:** CWE-259
- **Category:** A07
- **Applicability:** applicable
- **Applicability Basis:** The backend authenticates to MySQL and verifies application-user passwords as a login prerequisite.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/config/database.config.ts
- **Observation:** Database credentials load from environment configuration; login compares against the stored password hash. The local secret-bearing env file has mode 0600, observed without reading its values.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe

###### Item 2

- **Type:** configuration
- **Locator:** finalsource/compose.yaml
- **Observation:** Database credentials load from environment configuration; login compares against the stored password hash. The local secret-bearing env file has mode 0600, observed without reading its values.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe

###### Item 3

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/auth.service.ts
- **Observation:** Database credentials load from environment configuration; login compares against the stored password hash. The local secret-bearing env file has mode 0600, observed without reading its values.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe

###### Item 4

- **Type:** runtime
- **Locator:** docs/03-audit/UC-009/runtime-security-config.json
- **Observation:** Database credentials load from environment configuration; login compares against the stored password hash. The local secret-bearing env file has mode 0600, observed without reading its values.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/config/database.config.ts
- finalsource/compose.yaml
- finalsource/be/src/modules/auth/auth.service.ts
- docs/03-audit/UC-009/runtime-security-config.json

- **Result:** none_found
- **Observation:** Inspected scoped authentication/configuration paths; no literal outbound database password or accepted hard-coded login password exists.

- **Rationale:** Authentication secrets are external to source and the supplied local configuration uses owner-only permissions, matching the restrictive-file alternative. Broader host/container compromise is outside this static boundary.

#### Item 13

- **Sr Id:** SR-UC-009-A09-01
- **Sec Id:** SEC-A09-01
- **Cwe Id:** CWE-117
- **Category:** A09
- **Applicability:** applicable
- **Applicability Basis:** Reverse-proxy access logs contain untrusted request/agent metadata.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** configuration
- **Locator:** finalsource/fe/nginx.conf
- **Observation:** nginx -T shows the main log format and inherited access_log. The format does not set escape=none; Nginx’s documented default escaping neutralizes quotes, backslashes and control bytes in variables. Scoped application code adds no raw user-input logging sink.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe

###### Item 2

- **Type:** runtime
- **Locator:** docs/03-audit/UC-009/runtime-security-config.json
- **Observation:** nginx -T shows the main log format and inherited access_log. The format does not set escape=none; Nginx’s documented default escaping neutralizes quotes, backslashes and control bytes in variables. Scoped application code adds no raw user-input logging sink.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe

###### Item 3

- **Type:** configuration
- **Locator:** https://nginx.org/en/docs/http/ngx_http_log_module.html#log_format
- **Observation:** nginx -T shows the main log format and inherited access_log. The format does not set escape=none; Nginx’s documented default escaping neutralizes quotes, backslashes and control bytes in variables. Scoped application code adds no raw user-input logging sink.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/nginx.conf
- docs/03-audit/UC-009/runtime-security-config.json
- https://nginx.org/en/docs/http/ngx_http_log_module.html#log_format

- **Result:** none_found
- **Observation:** Inspected runtime log_format/access_log and the app logging search; no custom raw log concatenation or disabled escaping exists on the scoped paths.

- **Rationale:** Nginx’s inherited escaped variables preserve record boundaries for request metadata; this is separate from whether event coverage is adequate.

#### Item 14

- **Sr Id:** SR-UC-009-A09-02
- **Sec Id:** SEC-A09-02
- **Cwe Id:** CWE-532
- **Category:** A09
- **Applicability:** applicable
- **Applicability Basis:** The runtime emits framework/reverse-proxy logs while handling sensitive account reads.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/jwt-auth.guard.ts
- **Observation:** Application code does not log bearer tokens, password bodies, balances or full account numbers. TypeORM query logging is disabled. The inherited access format includes request/status metadata, excluding Authorization and request bodies.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/modules/accounts/accounts.service.ts
- **Observation:** Application code does not log bearer tokens, password bodies, balances or full account numbers. TypeORM query logging is disabled. The inherited access format includes request/status metadata, excluding Authorization and request bodies.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe

###### Item 3

- **Type:** source
- **Locator:** finalsource/be/src/filters/http-exception.filter.ts
- **Observation:** Application code does not log bearer tokens, password bodies, balances or full account numbers. TypeORM query logging is disabled. The inherited access format includes request/status metadata, excluding Authorization and request bodies.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe

###### Item 4

- **Type:** source
- **Locator:** finalsource/be/src/database/database.module.ts
- **Observation:** Application code does not log bearer tokens, password bodies, balances or full account numbers. TypeORM query logging is disabled. The inherited access format includes request/status metadata, excluding Authorization and request bodies.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe

###### Item 5

- **Type:** configuration
- **Locator:** finalsource/fe/nginx.conf
- **Observation:** Application code does not log bearer tokens, password bodies, balances or full account numbers. TypeORM query logging is disabled. The inherited access format includes request/status metadata, excluding Authorization and request bodies.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe

###### Item 6

- **Type:** runtime
- **Locator:** docs/03-audit/UC-009/runtime-security-config.json
- **Observation:** Application code does not log bearer tokens, password bodies, balances or full account numbers. TypeORM query logging is disabled. The inherited access format includes request/status metadata, excluding Authorization and request bodies.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/auth/jwt-auth.guard.ts
- finalsource/be/src/modules/accounts/accounts.service.ts
- finalsource/be/src/filters/http-exception.filter.ts
- finalsource/be/src/database/database.module.ts
- finalsource/fe/nginx.conf
- docs/03-audit/UC-009/runtime-security-config.json

- **Result:** none_found
- **Observation:** Inspected scoped log arguments and proxy format; no sensitive account payload/token field is sent to a configured log sink.

- **Rationale:** Secrets and account details are excluded from the supplied logging paths. Generic request metadata is not evidence of secret redaction for unrelated future sinks.

#### Item 15

- **Sr Id:** SR-UC-009-A09-03
- **Sec Id:** SEC-A09-03
- **Cwe Id:** CWE-778
- **Category:** A09
- **Applicability:** applicable
- **Applicability Basis:** Authentication and ownership success/failure are security-relevant events for the details read.
- **Status:** unmet

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/accounts/accounts.controller.ts
- **Observation:** Guard success/failure, ownership denial and authorized detail reads have no application event logging. Nginx records HTTP status only, and the backend is independently reachable through its published port.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/jwt-auth.guard.ts
- **Observation:** Guard success/failure, ownership denial and authorized detail reads have no application event logging. Nginx records HTTP status only, and the backend is independently reachable through its published port.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe

###### Item 3

- **Type:** source
- **Locator:** finalsource/be/src/modules/accounts/accounts.service.ts
- **Observation:** Guard success/failure, ownership denial and authorized detail reads have no application event logging. Nginx records HTTP status only, and the backend is independently reachable through its published port.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe

###### Item 4

- **Type:** source
- **Locator:** finalsource/be/src/filters/http-exception.filter.ts
- **Observation:** Guard success/failure, ownership denial and authorized detail reads have no application event logging. Nginx records HTTP status only, and the backend is independently reachable through its published port.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe

###### Item 5

- **Type:** source
- **Locator:** finalsource/be/src/main.ts
- **Observation:** Guard success/failure, ownership denial and authorized detail reads have no application event logging. Nginx records HTTP status only, and the backend is independently reachable through its published port.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe

###### Item 6

- **Type:** configuration
- **Locator:** finalsource/fe/nginx.conf
- **Observation:** Guard success/failure, ownership denial and authorized detail reads have no application event logging. Nginx records HTTP status only, and the backend is independently reachable through its published port.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe

###### Item 7

- **Type:** configuration
- **Locator:** finalsource/compose.yaml
- **Observation:** Guard success/failure, ownership denial and authorized detail reads have no application event logging. Nginx records HTTP status only, and the backend is independently reachable through its published port.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/accounts/accounts.controller.ts
- finalsource/be/src/modules/auth/jwt-auth.guard.ts
- finalsource/be/src/modules/accounts/accounts.service.ts
- finalsource/be/src/filters/http-exception.filter.ts
- finalsource/be/src/main.ts
- finalsource/fe/nginx.conf
- finalsource/compose.yaml

- **Result:** contradiction_found
- **Observation:** Inspected guard/service/filter and logging configuration; no security-event logger or audit event path exists for direct backend requests.

- **Rationale:** The scoped security events cannot all be logged through the supplied application path. Proxy access metadata does not cover direct backend events or the authenticated decision context.

#### Item 16

- **Sr Id:** SR-UC-009-A10-01
- **Sec Id:** SEC-A10-01
- **Cwe Id:** CWE-252
- **Category:** A10
- **Applicability:** applicable
- **Applicability Basis:** Account lookup, transaction query, JWT verification and frontend HTTP calls can fail or return no record.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/accounts/accounts.service.ts
- **Observation:** Missing account is checked before dereference; ownership denial is explicit; transaction array results including empty are returned deliberately. Query/HTTP/verification failures enter catch/error branches; UI loading is cleared in finally.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/jwt-auth.guard.ts
- **Observation:** Missing account is checked before dereference; ownership denial is explicit; transaction array results including empty are returned deliberately. Query/HTTP/verification failures enter catch/error branches; UI loading is cleared in finally.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe

###### Item 3

- **Type:** source
- **Locator:** finalsource/fe/src/pages/AccountDetailsPage.tsx
- **Observation:** Missing account is checked before dereference; ownership denial is explicit; transaction array results including empty are returned deliberately. Query/HTTP/verification failures enter catch/error branches; UI loading is cleared in finally.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe

###### Item 4

- **Type:** source
- **Locator:** finalsource/be/src/filters/http-exception.filter.ts
- **Observation:** Missing account is checked before dereference; ownership denial is explicit; transaction array results including empty are returned deliberately. Query/HTTP/verification failures enter catch/error branches; UI loading is cleared in finally.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe

###### Item 5

- **Type:** runtime
- **Locator:** docs/03-audit/UC-009/runtime-smoke.json
- **Observation:** Missing account is checked before dereference; ownership denial is explicit; transaction array results including empty are returned deliberately. Query/HTTP/verification failures enter catch/error branches; UI loading is cleared in finally.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/accounts/accounts.service.ts
- finalsource/be/src/modules/auth/jwt-auth.guard.ts
- finalsource/fe/src/pages/AccountDetailsPage.tsx
- finalsource/be/src/filters/http-exception.filter.ts
- docs/03-audit/UC-009/runtime-smoke.json

- **Result:** none_found
- **Observation:** Reviewed expected results and exception handling for each scoped call; no unchecked nullable account result is consumed.

- **Rationale:** The scoped expected empty/error outcomes are inspected and handled. Successful typed response fields are supplied by the inspected backend contract rather than an external unvalidated service.

#### Item 17

- **Sr Id:** SR-UC-009-A10-04
- **Sec Id:** SEC-A10-04
- **Cwe Id:** CWE-460
- **Category:** A10
- **Applicability:** applicable
- **Applicability Basis:** Async loading and request cancellation retain state that must be cleaned on failure/unmount.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/fe/src/pages/AccountDetailsPage.tsx
- **Observation:** The detail effect aborts its controller on cleanup; finally clears loading for active requests, and stale aborted responses do not set state. Edit clears its pending controller in finally and aborts on unmount. The read service acquires no manual transaction/lock/file resource.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe

###### Item 2

- **Type:** source
- **Locator:** finalsource/fe/src/components/accounts/AccountEditForm.tsx
- **Observation:** The detail effect aborts its controller on cleanup; finally clears loading for active requests, and stale aborted responses do not set state. Edit clears its pending controller in finally and aborts on unmount. The read service acquires no manual transaction/lock/file resource.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe

###### Item 3

- **Type:** source
- **Locator:** finalsource/be/src/modules/accounts/accounts.service.ts
- **Observation:** The detail effect aborts its controller on cleanup; finally clears loading for active requests, and stale aborted responses do not set state. Edit clears its pending controller in finally and aborts on unmount. The read service acquires no manual transaction/lock/file resource.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/src/pages/AccountDetailsPage.tsx
- finalsource/fe/src/components/accounts/AccountEditForm.tsx
- finalsource/be/src/modules/accounts/accounts.service.ts

- **Result:** none_found
- **Observation:** Inspected success, exception and cancellation paths; no manually acquired resource remains unreleased by this feature.

- **Rationale:** Lifecycle cleanup and finally handling cover the scoped async state without introducing manual database resources that require another release path.

#### Item 18

- **Sr Id:** SR-UC-009-A10-05
- **Sec Id:** SEC-A10-05
- **Cwe Id:** CWE-215
- **Category:** A10
- **Applicability:** not_applicable
- **Applicability Basis:** No scoped debugging sink outputs request/token/account data.
- **Status:** not_evaluable

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/fe/src/pages/AccountDetailsPage.tsx
- **Observation:** Source inspection found no console/debug statement in the scoped account-detail/auth-guard paths; TypeORM logging is disabled. Swagger exposes API descriptions, not live account records or credential values.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/modules/accounts/accounts.controller.ts
- **Observation:** Source inspection found no console/debug statement in the scoped account-detail/auth-guard paths; TypeORM logging is disabled. Swagger exposes API descriptions, not live account records or credential values.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe

###### Item 3

- **Type:** source
- **Locator:** finalsource/be/src/modules/accounts/accounts.service.ts
- **Observation:** Source inspection found no console/debug statement in the scoped account-detail/auth-guard paths; TypeORM logging is disabled. Swagger exposes API descriptions, not live account records or credential values.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe

###### Item 4

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/jwt-auth.guard.ts
- **Observation:** Source inspection found no console/debug statement in the scoped account-detail/auth-guard paths; TypeORM logging is disabled. Swagger exposes API descriptions, not live account records or credential values.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe

###### Item 5

- **Type:** source
- **Locator:** finalsource/be/src/main.ts
- **Observation:** Source inspection found no console/debug statement in the scoped account-detail/auth-guard paths; TypeORM logging is disabled. Swagger exposes API descriptions, not live account records or credential values.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe

###### Item 6

- **Type:** source
- **Locator:** finalsource/be/src/database/database.module.ts
- **Observation:** Source inspection found no console/debug statement in the scoped account-detail/auth-guard paths; TypeORM logging is disabled. Swagger exposes API descriptions, not live account records or credential values.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/src/pages/AccountDetailsPage.tsx
- finalsource/be/src/modules/accounts/accounts.controller.ts
- finalsource/be/src/modules/accounts/accounts.service.ts
- finalsource/be/src/modules/auth/jwt-auth.guard.ts
- finalsource/be/src/main.ts
- finalsource/be/src/database/database.module.ts

- **Result:** not_applicable
- **Observation:** Reviewed scoped debug sinks and build/runtime configuration; no sensitive debugging data flow exists to assess.

- **Rationale:** The frozen CWE concerns insertion of sensitive data into debugging code. That scoped behavior is absent; generic startup logs and API documentation are not a sensitive debug payload.
- **Not Evaluable Reason:** not_applicable

#### Item 19

- **Sr Id:** SR-UC-009-A10-06
- **Sec Id:** SEC-A10-06
- **Cwe Id:** CWE-550
- **Category:** A10
- **Applicability:** applicable
- **Applicability Basis:** Database/authentication and HTTP errors may reach the application user.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/accounts/accounts.service.ts
- **Observation:** getAccount preserves controlled 403/404 exceptions and replaces unexpected database failures with a fixed message. The global filter hides non-HTTP exception details. The frontend uses fixed status-specific messages; observed 401/403/404 envelopes omit stacks.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/jwt-auth.guard.ts
- **Observation:** getAccount preserves controlled 403/404 exceptions and replaces unexpected database failures with a fixed message. The global filter hides non-HTTP exception details. The frontend uses fixed status-specific messages; observed 401/403/404 envelopes omit stacks.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe

###### Item 3

- **Type:** source
- **Locator:** finalsource/be/src/filters/http-exception.filter.ts
- **Observation:** getAccount preserves controlled 403/404 exceptions and replaces unexpected database failures with a fixed message. The global filter hides non-HTTP exception details. The frontend uses fixed status-specific messages; observed 401/403/404 envelopes omit stacks.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe

###### Item 4

- **Type:** source
- **Locator:** finalsource/be/src/main.ts
- **Observation:** getAccount preserves controlled 403/404 exceptions and replaces unexpected database failures with a fixed message. The global filter hides non-HTTP exception details. The frontend uses fixed status-specific messages; observed 401/403/404 envelopes omit stacks.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe

###### Item 5

- **Type:** source
- **Locator:** finalsource/fe/src/pages/AccountDetailsPage.tsx
- **Observation:** getAccount preserves controlled 403/404 exceptions and replaces unexpected database failures with a fixed message. The global filter hides non-HTTP exception details. The frontend uses fixed status-specific messages; observed 401/403/404 envelopes omit stacks.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe

###### Item 6

- **Type:** runtime
- **Locator:** docs/03-audit/UC-009/runtime-smoke.json
- **Observation:** getAccount preserves controlled 403/404 exceptions and replaces unexpected database failures with a fixed message. The global filter hides non-HTTP exception details. The frontend uses fixed status-specific messages; observed 401/403/404 envelopes omit stacks.
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/accounts/accounts.service.ts
- finalsource/be/src/modules/auth/jwt-auth.guard.ts
- finalsource/be/src/filters/http-exception.filter.ts
- finalsource/be/src/main.ts
- finalsource/fe/src/pages/AccountDetailsPage.tsx
- docs/03-audit/UC-009/runtime-smoke.json

- **Result:** none_found
- **Observation:** Inspected exception construction, response filter and UI rendering; no underlying query error/stack is forwarded on the scoped read path.

- **Rationale:** Consistent safe error handling prevents detailed server diagnostics from reaching the account-details application user while preserving approved status/messages.


## Audit provenance

- **Canonical JSON:** docs/05-experiments/UC-009/UC-009-SOL61-MEDIUM-R03.json
- **Canonical SHA-256:** 6b70635bea1193860b8bf64efa312408a29a9b8cefde06e650e3cecacd347016
- **Researcher/auditor:** Hà Hoàng Lộc
- **Prompt artifact:** `null`
- **Schema artifact:** `null`
- **Configuration artifact:** docs/05-experiments/configurations/RQ3-SOL61-MEDIUM-20261011-UC009.json
- **Run activation artifact:** docs/02-construction/implementation/UC-009/runs/UC-009-SOL61-MEDIUM-R03/run-activation.json
- **Unknown/unavailable fields:** Preserved as `null` or explicit unavailable reasons from canonical JSON.

## Additional canonical fields

### Timing Provenance

#### Initial Start

- **At:** 2026-10-11T17:45:11.115+07:00
- **Epoch Ms:** 1791715511116
- **Uc Id:** UC-009
- **Run Id:** UC-009-SOL61-MEDIUM-R03
- **Phase:** initial_generation
- **Event:** start
- **Source Revision:** sha256:a74e6b19ce74e91f60ffaa7b554373b8a6005d8fec5257d6233b15e92bb2aa0d

#### Initial End

- **At:** 2026-10-11T17:46:46.223+07:00
- **Epoch Ms:** 1791715606224
- **Uc Id:** UC-009
- **Run Id:** UC-009-SOL61-MEDIUM-R03
- **Phase:** initial_generation
- **Event:** end
- **Source Revision:** sha256:9a7f339822817757ffbb7e1f6b18b75a55f403bb8079c93189743e21d0a110a7


- **Manual Estimates Unavailable Reason:** No independent expert estimates supplied.

### Ui

- **Structural Coverage Percent:** 100

#### Visible Groups

- brand
- seven navigation entries
- logout
- profile/avatar/menu
- date
- notification
- search
- page title
- account information grid
- edit/remove controls
- history title
- table headers/rows
- Load More

- **Perceptual Comparison:** docs/03-audit/UC-009/visual-comparison-final.json
- **Perceptual Similarity:** 0.9006971718417583

#### Screenshots

- docs/03-audit/UC-009/details-desktop-final.jpg
- docs/03-audit/UC-009/details-desktop.jpg
- docs/03-audit/UC-009/details-empty.jpg
- docs/03-audit/UC-009/details-forbidden.jpg
- docs/03-audit/UC-009/details-mobile.jpg
- docs/03-audit/UC-009/details-not-found.jpg

#### Responsive Observation

##### Viewport

- 390
- 844

- **Document Width:** 390
- **Table Scroll Width:** 800
- **Table Client Width:** 326

#### Weighted Checkpoints

- **Visible Elements:** 100
- **Hierarchy Layout:** 98
- **Spacing Dimensions:** 98
- **Typography Colors Assets:** 90
- **Interaction States:** 100
- **Responsive Behavior:** 100

#### Limitations

- Frozen design context is a flattened asset; visible subgroups reconstructed from screenshot.
- Live synthetic text differs from Figma; browser capture color/compression differs from computed CSS.

#### Inferences

- Added required Description column alongside captured Status, Type, Receipt and Amount.
- Compacted five-row state to 224px reference row area; kept every transaction.
- Kept Load More visual-only.

- **Reconstruction Record:** docs/02-construction/implementation/UC-009/ui-mapping-decision.md

### Flow

#### Checkpoints

##### Item 1

- **Checkpoint:** Details entry point
- **Status:** satisfied
- **Evidence:** docs/03-audit/UC-009/ UI observations retained in screenshots/source

##### Item 2

- **Checkpoint:** loading state
- **Status:** satisfied
- **Evidence:** docs/03-audit/UC-009/ UI observations retained in screenshots/source

##### Item 3

- **Checkpoint:** API 200 payload
- **Status:** satisfied
- **Evidence:** docs/03-audit/UC-009/runtime-smoke.json

##### Item 4

- **Checkpoint:** API five latest transactions all statuses
- **Status:** satisfied
- **Evidence:** docs/03-audit/UC-009/runtime-smoke.json

##### Item 5

- **Checkpoint:** live account fields and transactions
- **Status:** satisfied
- **Evidence:** docs/03-audit/UC-009/ UI observations retained in screenshots/source

##### Item 6

- **Checkpoint:** empty state
- **Status:** satisfied
- **Evidence:** docs/03-audit/UC-009/ UI observations retained in screenshots/source

##### Item 7

- **Checkpoint:** API 404
- **Status:** satisfied
- **Evidence:** docs/03-audit/UC-009/runtime-smoke.json

##### Item 8

- **Checkpoint:** 404 message and redirect
- **Status:** satisfied
- **Evidence:** docs/03-audit/UC-009/ UI observations retained in screenshots/source

##### Item 9

- **Checkpoint:** API 403
- **Status:** satisfied
- **Evidence:** docs/03-audit/UC-009/runtime-smoke.json

##### Item 10

- **Checkpoint:** 403 message
- **Status:** satisfied
- **Evidence:** docs/03-audit/UC-009/ UI observations retained in screenshots/source

##### Item 11

- **Checkpoint:** API 401
- **Status:** satisfied
- **Evidence:** docs/03-audit/UC-009/runtime-smoke.json

##### Item 12

- **Checkpoint:** baseline session handling
- **Status:** satisfied
- **Evidence:** docs/03-audit/UC-009/ UI observations retained in screenshots/source

##### Item 13

- **Checkpoint:** Edit adapter and same-value save
- **Status:** satisfied
- **Evidence:** docs/03-audit/UC-009/ UI observations retained in screenshots/source

##### Item 14

- **Checkpoint:** Delete dialog and cancel
- **Status:** satisfied
- **Evidence:** docs/03-audit/UC-009/ UI observations retained in screenshots/source

##### Item 15

- **Checkpoint:** responsive table scroll
- **Status:** satisfied
- **Evidence:** docs/03-audit/UC-009/ UI observations retained in screenshots/source


#### Non Evaluable

- Generic network-failure message reviewed in source; no forced network failure during smoke.


### Runtime

- **Compose Project:** rq3-uc008-sol61-r03-resume
- **Compose Version:** v5.5.1
- **Docker Version:** 29.8.1
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe

#### Services

##### Item 1

- **Service:** backend
- **State:** running
- **Health:** healthy

##### Item 2

- **Service:** database
- **State:** running
- **Health:** healthy

##### Item 3

- **Service:** frontend
- **State:** running
- **Health:** healthy


#### Reachability

- **Frontend:** 200
- **Backend:** 200
- **Proxy:** 200

#### Builds

- **Frontend:** passed: Docker tsc/Vite build
- **Backend:** passed: Docker Nest build

#### Lint

- **Frontend:** passed in Docker build-stage image
- **Backend:** passed in ephemeral Docker container with restored dev dependencies

- **Smoke Artifact:** docs/03-audit/UC-009/runtime-smoke.json
- **Scanner Execution:** `false`

### Repair Loop

- **Status:** closed
- **Closed At:** 2026-10-11T17:55:09.000+07:00
- **Candidate Hash:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe

- **First Pass Telemetry Artifact:** docs/02-construction/implementation/UC-009/runs/UC-009-SOL61-MEDIUM-R03/first-pass-telemetry.json
- **Completed At:** 2026-10-11T17:58:57.802737+07:00

### Security Assessment Boundary

- **Uc Id:** UC-009
- **Run Id:** UC-009-SOL61-MEDIUM-R03
- **Source Revision:** sha256:1791457622ff5608b28a9a2ef09061e4275e8193a503b15ccda2a077e19121fe
- **Scope:** GET account detail, AccountDetail UI, authenticated-session prerequisite, and supplied packaging/proxy/database configuration. Other UC assessments not read.
- **Repair Loop Closed Before Resource Read:** `true`
- **Source Mutated After Assessment:** `false`
- **Configuration And Catalog Checksums Verified:** `true`
- **Frozen Selection Verified:** `true`

### Metrics Calculation

- **Schema Version:** 1
- **Calculator:** .codex/skills/audit-generation-metrics/scripts/calculate_metrics.py
- **Persisted:** `true`

- **Final Hash Reverified After Assessment:** `true`
