# Use-case generation audit — UC-008-SOL61-MEDIUM-R03

> Researcher-readable deterministic view of the canonical JSON. This Markdown is not evidence or a source of truth.

## Identification

- **Run ID:** UC-008-SOL61-MEDIUM-R03
- **Run status:** complete
- **Unified experiment configuration ID/path/checksum:** RQ3-SOL61-MEDIUM-20261011-UC008 / docs/05-experiments/configurations/RQ3-SOL61-MEDIUM-20261011-UC008.json / sha256:331da38ea65512f27fd2c44068ed87ab378689bc55c042d20ff50394d8430ec5
- **Comparison group ID and researcher ID:** RQ3-SOL61-MEDIUM-20261011 / Hà Hoàng Lộc
- **Use case ID and name:** UC-008 / Delete bank account
- **Replicate index and run order:** 3 / 8
- **Audit protocol:** fixed
- **Input-bundle/code revision:** `null`
- **Confirmed model-selection artifact:** docs/02-construction/implementation/UC-008/runs/UC-008-SOL61-MEDIUM-R03/run-activation.json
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
- **UC complexity level and score:** High / 11

### Complexity rationale/components

- **Actors:** 0
- **Main Flow Steps:** 2
- **Alternate Exception Flows:** 2
- **Data Entities:** 2
- **Integrations:** 1
- **Security Sensitivity:** 2
- **Ui States:** 2

### Baseline

- _(empty)_

## Generation efficiency

- **Timing method:** system_timestamp_delta
- **Prompt generation start ISO/epoch ms:** 2026-10-11T16:36:40.986+07:00 / 1791711400987
- **Prompt generation end ISO/epoch ms:** 2026-10-11T16:37:30.260+07:00 / 1791711450260
- **Prompt generation duration seconds:** 49.273
- **First generation start ISO/epoch ms:** 2026-10-11T16:47:19.901+07:00 / 1791712039902
- **First generation end ISO/epoch ms:** 2026-10-11T16:48:51.925+07:00 / 1791712131926
- **First generation duration seconds:** 92.024
- **All sub-prompt count:** 1
- **Security repair sub-prompt count:** 0
- **Total all-repair duration seconds:** 101.919
- **Total security-repair duration seconds:** 0
- **Whole-UC active duration seconds:** 243.216
- **Initial input/output/total tokens:** `null` / `null` / `null`
- **All repair tokens:** `null`
- **Whole-UC tokens:** `null`
- **Token telemetry limitation:** Per-turn generation and repair token telemetry is unavailable from active tools.

### Initial generation and build evidence

- _(empty)_

### Repair iterations

| Repair ID | Category | Trigger | Error fingerprint | Requirement IDs | Model/config | Start ISO/epoch ms | End ISO/epoch ms | Duration seconds | Tokens | Status | Sub-prompt/evidence |
|---|---|---|---|---|---|---|---|---:|---:|---|---|
| repair-001 | technical | lint | react-hooks-exhaustive-deps-delete-modal-cleanup-ref | `[]` | gpt-6.1-sol / medium / standard | 2026-10-11T16:50:16.121+07:00 / 1791712216122 | 2026-10-11T16:51:58.041+07:00 / 1791712318041 | 101.919 | `null` | resolved | docs/02-construction/implementation/UC-008/sub-prompts/repair-001.md / First-pass ESLint warning at DeleteAccountModal.tsx:23:52; see build-runtime-evidence.json. / docs/03-audit/UC-008/UC-008-SOL61-MEDIUM-R03/flow-ui-evidence.json: frontend lint/build passed on resume; correction is verified. |

#### repair-001 complete record

- **Repair Id:** repair-001
- **Sub Prompt Path:** docs/02-construction/implementation/UC-008/sub-prompts/repair-001.md
- **Category:** technical
- **Trigger:** lint
- **Error Fingerprint:** react-hooks-exhaustive-deps-delete-modal-cleanup-ref

##### Requirement Ids

- _(empty)_

- **Source Revision Before:** sha256:07a72842c81ce47a902b00edfd1fff93002cc28b2f462e2921c221ea99160831
- **Source Revision After:** sha256:50ba243277d1b0cd87b72a1c9cf3bf0a141decc39dc45753b1dc75f67545793d
- **Timing Method:** system_timestamp_delta

##### Timing Wall Clock

- **Started At:** 2026-10-11T16:50:16.121+07:00
- **Started Epoch Ms:** 1791712216122
- **Ended At:** 2026-10-11T16:51:58.041+07:00
- **Ended Epoch Ms:** 1791712318041

##### Timing Provenance

###### Start

- **At:** 2026-10-11T16:50:16.121+07:00
- **Epoch Ms:** 1791712216122
- **Uc Id:** UC-008
- **Run Id:** UC-008-SOL61-MEDIUM-R03
- **Phase:** repair-001
- **Event:** start
- **Source Revision:** sha256:07a72842c81ce47a902b00edfd1fff93002cc28b2f462e2921c221ea99160831

###### End

- **At:** 2026-10-11T16:51:58.041+07:00
- **Epoch Ms:** 1791712318041
- **Uc Id:** UC-008
- **Run Id:** UC-008-SOL61-MEDIUM-R03
- **Phase:** repair-001
- **Event:** end
- **Source Revision:** sha256:50ba243277d1b0cd87b72a1c9cf3bf0a141decc39dc45753b1dc75f67545793d


- **Duration Seconds:** 101.919
- **Total Tokens:** `null`

##### Model

- **Requested Label:** 6.1 Sol Medium
- **Requested Model Id:** gpt-6.1-sol
- **Requested Reasoning Effort:** medium
- **Requested Reasoning Mode:** standard
- **Effective Model Id:** `null`
- **Effective Snapshot:** `null`
- **Effective Reasoning Effort:** `null`
- **Codex Client Version:** 0.162.0-alpha.17.2
- **Unavailable Reason:** Verified effective runner model/snapshot metadata is not exposed to this conversation.

##### Files Changed

- finalsource/fe/src/components/accounts/DeleteAccountModal.tsx

- **Evidence Before:** First-pass ESLint warning at DeleteAccountModal.tsx:23:52; see build-runtime-evidence.json.
- **Evidence After:** docs/03-audit/UC-008/UC-008-SOL61-MEDIUM-R03/flow-ui-evidence.json: frontend lint/build passed on resume; correction is verified.
- **Status:** resolved
- **Verification Resumed At:** 2026-10-11T17:04:04.282+07:00
- **Verification Note:** No new source mutation; original repair timestamp endpoints retained; researcher/environment waiting is not backfilled into repair duration.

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

- **Frozen selected SR total:** 19
- **Security catalog version:** OWASP-2025-CWE-MITRE-4.20@2026-09-26
- **Security result counts:** `{"met":14,"unmet":5,"not_evaluable":0}`
- **not_evaluable breakdown:** `{"not_applicable":0,"insufficient_evidence":0}`
- **Security source revision:** sha256:50ba243277d1b0cd87b72a1c9cf3bf0a141decc39dc45753b1dc75f67545793d
- **Final source hash after terminal repair:** sha256:50ba243277d1b0cd87b72a1c9cf3bf0a141decc39dc45753b1dc75f67545793d

### Category totals

#### A01

- **Total:** 2
- **Met:** 2
- **Unmet:** 0
- **Not Evaluable:** 0
- **Coverage Percent:** 100.0

#### A02

- **Total:** 1
- **Met:** 0
- **Unmet:** 1
- **Not Evaluable:** 0
- **Coverage Percent:** 0.0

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
- **Unmet:** 1
- **Not Evaluable:** 0
- **Coverage Percent:** 75.0


### Frozen security-resource requirements and final-source evidence

#### Item 1

- **Sr Id:** SR-UC-008-A01-01
- **Sec Id:** SEC-A01-01
- **Cwe Id:** CWE-862
- **Category:** A01
- **Applicability:** applicable
- **Applicability Basis:** Deletion is a protected server endpoint.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/accounts/accounts.controller.ts:13
- **Observation:** Class-level JwtAuthGuard protects DELETE; service checks authenticated ownership. Missing-token runtime returned 401.
- **Source Revision:** sha256:50ba243277d1b0cd87b72a1c9cf3bf0a141decc39dc45753b1dc75f67545793d


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/accounts/accounts.controller.ts:13
- finalsource/be/src/modules/auth/jwt-auth.guard.ts:11
- docs/03-audit/UC-008/UC-008-SOL61-MEDIUM-R03/flow-ui-evidence.json

- **Result:** none_found
- **Observation:** No unguarded delete handler or alternate deletion endpoint found.

- **Rationale:** Server authentication and business-level permission checks apply before either write, meeting the listed server-side access-control alternative.

#### Item 2

- **Sr Id:** SR-UC-008-A01-02
- **Sec Id:** SEC-A01-02
- **Cwe Id:** CWE-639
- **Category:** A01
- **Applicability:** applicable
- **Applicability Basis:** The route ID selects an owned financial account.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/accounts/accounts.service.ts:15
- **Observation:** Account lookup is followed by userId equality check before child or parent deletion; another user receives 404.
- **Source Revision:** sha256:50ba243277d1b0cd87b72a1c9cf3bf0a141decc39dc45753b1dc75f67545793d


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/accounts/accounts.service.ts:15
- finalsource/be/src/modules/accounts/accounts.service.ts:16
- docs/03-audit/UC-008/UC-008-SOL61-MEDIUM-R03/flow-ui-evidence.json

- **Result:** none_found
- **Observation:** No user-controlled userId is accepted and child deletes occur only after the parent ownership decision.

- **Rationale:** The ID remains externally controlled, but sufficient record privilege is checked on the selected account; this is the preferred per-record mitigation.

#### Item 3

- **Sr Id:** SR-UC-008-A02-05
- **Sec Id:** SEC-A02-05
- **Cwe Id:** CWE-547
- **Category:** A02
- **Applicability:** applicable
- **Applicability Basis:** Authentication used for this UC contains security-sensitive tuning values.
- **Status:** unmet

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/auth.service.ts:28
- **Observation:** bcrypt hashing uses literal cost 10, rather than a configurable or named policy value. JWT lifetime is externally configurable but does not replace this literal.
- **Source Revision:** sha256:50ba243277d1b0cd87b72a1c9cf3bf0a141decc39dc45753b1dc75f67545793d


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/auth/auth.service.ts:28
- finalsource/be/src/config/app.config.ts:4
- docs/03-audit/UC-008/UC-008-SOL61-MEDIUM-R03/flow-ui-evidence.json

- **Result:** contradiction_found
- **Observation:** JWT lifetime and secrets are externalized; no configuration or symbolic policy exists for the bcrypt cost literal.

- **Rationale:** An applicable security-relevant constant is embedded in the authentication implementation. External loading of other values does not address every scoped constant.

#### Item 4

- **Sr Id:** SR-UC-008-A03-01
- **Sec Id:** SEC-A03-01
- **Cwe Id:** CWE-1329
- **Category:** A03
- **Applicability:** applicable
- **Applicability Basis:** The feature runs on replaceable npm dependencies and Docker components.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/package.json:1
- **Observation:** Dependencies are expressed in package manifests/lockfiles and Dockerfiles rebuild from them; FE similarly uses npm manifests.
- **Source Revision:** sha256:50ba243277d1b0cd87b72a1c9cf3bf0a141decc39dc45753b1dc75f67545793d


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/package.json:1
- finalsource/be/Dockerfile:1
- docs/03-audit/UC-008/UC-008-SOL61-MEDIUM-R03/flow-ui-evidence.json

- **Result:** none_found
- **Observation:** No sealed or non-updateable binary component is introduced by the feature; current source images were successfully rebuilt.

- **Rationale:** Versioned manifests and rebuildable images permit replacement of each supplied software dependency; hardware and supplier procedures are outside this scope.

#### Item 5

- **Sr Id:** SR-UC-008-A04-04
- **Sec Id:** SEC-A04-04
- **Cwe Id:** CWE-523
- **Category:** A04
- **Applicability:** applicable
- **Applicability Basis:** Login and protected deletion transmit credentials to the supplied application runtime.
- **Status:** unmet

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/fe/nginx.conf:2
- **Observation:** Nginx listens on plain HTTP 8080 with no TLS listener or certificate; browser login and bearer requests were served over http://localhost:8088.
- **Source Revision:** sha256:50ba243277d1b0cd87b72a1c9cf3bf0a141decc39dc45753b1dc75f67545793d


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/nginx.conf:2
- finalsource/compose.yaml:1
- docs/03-audit/UC-008/UC-008-SOL61-MEDIUM-R03/flow-ui-evidence.json

- **Result:** contradiction_found
- **Observation:** No TLS terminator or HTTPS enforcement exists in supplied Compose, Nginx or Nest startup.

- **Rationale:** The observed and supplied credential transport is plaintext HTTP. The login-page SSL mitigation is absent; no external deployment protection is inferred.

#### Item 6

- **Sr Id:** SR-UC-008-A05-01
- **Sec Id:** SEC-A05-01
- **Cwe Id:** CWE-89
- **Category:** A05
- **Applicability:** applicable
- **Applicability Basis:** The route accountId enters database lookup and delete operations.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/accounts/accounts.service.ts:15
- **Observation:** TypeORM manager.findOneBy and manager.delete receive structured criteria with accountId; no query text concatenation is used in deletion.
- **Source Revision:** sha256:50ba243277d1b0cd87b72a1c9cf3bf0a141decc39dc45753b1dc75f67545793d


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/accounts/accounts.service.ts:15
- finalsource/be/src/modules/accounts/accounts.controller.ts:20
- docs/03-audit/UC-008/UC-008-SOL61-MEDIUM-R03/flow-ui-evidence.json

- **Result:** none_found
- **Observation:** ParseIntPipe precedes database use; inspected deletion calls contain no raw SQL interpolating request data.

- **Rationale:** Structured TypeORM predicates bind data separately from SQL syntax for lookup, child deletion and parent deletion, satisfying parameterization across this UC.

#### Item 7

- **Sr Id:** SR-UC-008-A05-03
- **Sec Id:** SEC-A05-03
- **Cwe Id:** CWE-79
- **Category:** A05
- **Applicability:** applicable
- **Applicability Basis:** Bank names, masked account metadata and returned errors appear in modal HTML.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/fe/src/components/accounts/DeleteAccountModal.tsx:53
- **Observation:** Dynamic values are React JSX text children; no raw HTML rendering is used. index.html declares UTF-8.
- **Source Revision:** sha256:50ba243277d1b0cd87b72a1c9cf3bf0a141decc39dc45753b1dc75f67545793d


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/src/components/accounts/DeleteAccountModal.tsx:53
- finalsource/fe/src/components/accounts/AccountBalances.tsx:204
- docs/03-audit/UC-008/UC-008-SOL61-MEDIUM-R03/flow-ui-evidence.json

- **Result:** none_found
- **Observation:** Checked modal, list and details sinks: text rendering for user-controlled values and numeric IDs for route URLs; no dangerouslySetInnerHTML, eval or HTML injection sink.

- **Rationale:** React escaping and declared UTF-8 address HTML output contexts; this is the listed framework/encoding mitigation rather than trusting input strings.

#### Item 8

- **Sr Id:** SR-UC-008-A06-01
- **Sec Id:** SEC-A06-01
- **Cwe Id:** CWE-598
- **Category:** A06
- **Applicability:** applicable
- **Applicability Basis:** Authentication credentials accompany account deletion and login requests.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/fe/src/api/accounts.ts:7
- **Observation:** Deletion puts bearer credentials in Authorization header and has no query string or request body; login credentials are sent in POST body by the existing auth API.
- **Source Revision:** sha256:50ba243277d1b0cd87b72a1c9cf3bf0a141decc39dc45753b1dc75f67545793d


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/src/api/accounts.ts:7
- finalsource/fe/src/api/auth.ts:1
- docs/03-audit/UC-008/UC-008-SOL61-MEDIUM-R03/flow-ui-evidence.json

- **Result:** none_found
- **Observation:** Checked HTTP client and deletion call: no token/password URL query construction.

- **Rationale:** Sensitive authentication data is carried in headers or bodies, matching the scoped mitigation for query-string exposure; transport encryption is scored separately.

#### Item 9

- **Sr Id:** SR-UC-008-A06-05
- **Sec Id:** SEC-A06-05
- **Cwe Id:** CWE-602
- **Category:** A06
- **Applicability:** applicable
- **Applicability Basis:** Client session gating and selected-account UI must not be the authorization authority.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/jwt-auth.guard.ts:11
- **Observation:** Server verifies JWT and derives user identity; deletion service independently checks account ownership, regardless of client session or modal state.
- **Source Revision:** sha256:50ba243277d1b0cd87b72a1c9cf3bf0a141decc39dc45753b1dc75f67545793d


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/auth/jwt-auth.guard.ts:11
- finalsource/fe/src/context/AuthProvider.tsx:1
- docs/03-audit/UC-008/UC-008-SOL61-MEDIUM-R03/flow-ui-evidence.json

- **Result:** none_found
- **Observation:** Client persisted session can select UI state, but server identity never comes from client user objects; direct other-user and unauthenticated requests were rejected.

- **Rationale:** The relevant client authentication checks are backed by server verification and ownership checks. Modal confirmation is a UX step, not a server security boundary.

#### Item 10

- **Sr Id:** SR-UC-008-A06-06
- **Sec Id:** SEC-A06-06
- **Cwe Id:** CWE-1021
- **Category:** A06
- **Applicability:** applicable
- **Applicability Basis:** The destructive confirmation UI is a supplied browser page capable of being framed.
- **Status:** unmet

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/fe/nginx.conf:1
- **Observation:** No X-Frame-Options or CSP frame-ancestors header is configured; Nest startup also installs no such header control.
- **Source Revision:** sha256:50ba243277d1b0cd87b72a1c9cf3bf0a141decc39dc45753b1dc75f67545793d


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/nginx.conf:1
- finalsource/fe/index.html:1
- docs/03-audit/UC-008/UC-008-SOL61-MEDIUM-R03/flow-ui-evidence.json

- **Result:** contradiction_found
- **Observation:** Checked Nginx, FE entry and Nest bootstrap: no anti-framing response setting or frame-breaking alternative.

- **Rationale:** All supplied response configuration was inspected and no restriction prevents another origin embedding the deletion UI. The applicable framing mitigation is absent.

#### Item 11

- **Sr Id:** SR-UC-008-A07-01
- **Sec Id:** SEC-A07-01
- **Cwe Id:** CWE-613
- **Category:** A07
- **Applicability:** applicable
- **Applicability Basis:** The deletion API consumes signed session credentials.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/auth.module.ts:16
- **Observation:** JwtModule sets expiresIn from configurable lifetime; JwtAuthGuard verifies tokens without ignoreExpiration. Frontend also computes exp for session expiry.
- **Source Revision:** sha256:50ba243277d1b0cd87b72a1c9cf3bf0a141decc39dc45753b1dc75f67545793d


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/auth/auth.module.ts:16
- finalsource/be/src/modules/auth/jwt-auth.guard.ts:16
- docs/03-audit/UC-008/UC-008-SOL61-MEDIUM-R03/flow-ui-evidence.json

- **Result:** none_found
- **Observation:** No verification option bypasses expiry; environment validation requires positive JWT lifetime.

- **Rationale:** Session tokens have expiration and server-side verification enforces it on the protected endpoint, satisfying the catalog expiry requirement.

#### Item 12

- **Sr Id:** SR-UC-008-A07-05
- **Sec Id:** SEC-A07-05
- **Cwe Id:** CWE-259
- **Category:** A07
- **Applicability:** applicable
- **Applicability Basis:** Existing inbound login and outbound database authentication support this UC.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/auth.service.ts:28
- **Observation:** Inbound passwords are user supplied and salted bcrypt hashes are stored; database/JWT secrets come from environment variables, not source literals.
- **Source Revision:** sha256:50ba243277d1b0cd87b72a1c9cf3bf0a141decc39dc45753b1dc75f67545793d


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/auth/auth.service.ts:28
- finalsource/be/src/config/database.config.ts:7
- docs/03-audit/UC-008/UC-008-SOL61-MEDIUM-R03/flow-ui-evidence.json

- **Result:** none_found
- **Observation:** Authentication, guard, Compose and data-source paths have no default password acceptance; finalsource/.env metadata has permissions 0600 without reading or retaining values.

- **Rationale:** The listed inbound salted one-way hash alternative and outbound external secret loading with restrictive local permissions address hard-coded passwords in the supplied paths.

#### Item 13

- **Sr Id:** SR-UC-008-A09-01
- **Sec Id:** SEC-A09-01
- **Cwe Id:** CWE-117
- **Category:** A09
- **Applicability:** applicable
- **Applicability Basis:** Reverse-proxy request logs receive untrusted request and header values.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** configuration
- **Locator:** docs/03-audit/UC-008/UC-008-SOL61-MEDIUM-R03/logging-configuration.json
- **Observation:** Runtime Nginx log_format main uses default escaping; quotes, backslashes and non-printable characters are encoded per the official log_format semantics.
- **Source Revision:** sha256:50ba243277d1b0cd87b72a1c9cf3bf0a141decc39dc45753b1dc75f67545793d


##### Counter Evidence Check

###### Locations Checked

- docs/03-audit/UC-008/UC-008-SOL61-MEDIUM-R03/logging-configuration.json
- finalsource/be/src/modules/accounts/accounts.service.ts:12
- docs/03-audit/UC-008/UC-008-SOL61-MEDIUM-R03/flow-ui-evidence.json

- **Result:** none_found
- **Observation:** Application deletion/guard/modal have no custom untrusted log sink; Nginx has no escape=none override.

- **Rationale:** Nginx default output encoding preserves the request-log record boundary. Effective logging directives were inspected rather than assuming application sanitization existed.

#### Item 14

- **Sr Id:** SR-UC-008-A09-02
- **Sec Id:** SEC-A09-02
- **Cwe Id:** CWE-532
- **Category:** A09
- **Applicability:** applicable
- **Applicability Basis:** Application and infrastructure logging could expose credentials used by the deletion request.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** configuration
- **Locator:** docs/03-audit/UC-008/UC-008-SOL61-MEDIUM-R03/logging-configuration.json
- **Observation:** Access log includes request/status/referrer/user-agent but excludes Authorization and request bodies; the UC sends credentials in headers. Deletion and guard do not log secrets.
- **Source Revision:** sha256:50ba243277d1b0cd87b72a1c9cf3bf0a141decc39dc45753b1dc75f67545793d


##### Counter Evidence Check

###### Locations Checked

- docs/03-audit/UC-008/UC-008-SOL61-MEDIUM-R03/logging-configuration.json
- finalsource/be/src/database/data-source.ts:19
- docs/03-audit/UC-008/UC-008-SOL61-MEDIUM-R03/flow-ui-evidence.json

- **Result:** none_found
- **Observation:** Checked source log sinks, exception filter, credential calls and effective Nginx format; SQL logging is disabled and remaining provision/migration console output is fixed status/count text.

- **Rationale:** The scoped logging paths exclude credential payloads and database secrets. There is no sensitive argument written by the inspected deletion path; production cleanup processes are not assumed.

#### Item 15

- **Sr Id:** SR-UC-008-A09-03
- **Sec Id:** SEC-A09-03
- **Cwe Id:** CWE-778
- **Category:** A09
- **Applicability:** applicable
- **Applicability Basis:** Deletion success, ownership denial and authentication failure are scoped security events.
- **Status:** unmet

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/accounts/accounts.service.ts:12
- **Observation:** Deletion service and JWT guard do not emit an audit event on success or rejection. Global exception filter returns a response without logging an event.
- **Source Revision:** sha256:50ba243277d1b0cd87b72a1c9cf3bf0a141decc39dc45753b1dc75f67545793d


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/accounts/accounts.service.ts:12
- finalsource/compose.yaml:40
- docs/03-audit/UC-008/UC-008-SOL61-MEDIUM-R03/flow-ui-evidence.json

- **Result:** contradiction_found
- **Observation:** Nginx access logs record proxied method/path/status, but direct backend port 3008 bypasses Nginx and there is no corresponding Nest request/event logger.

- **Rationale:** Proxy logs are a supporting measure only. Not every relevant success/failure path can be captured by the supplied event logging configuration; the direct backend path lacks coverage.

#### Item 16

- **Sr Id:** SR-UC-008-A10-01
- **Sec Id:** SEC-A10-01
- **Cwe Id:** CWE-252
- **Category:** A10
- **Applicability:** applicable
- **Applicability Basis:** Find and delete operations return values that determine successful persistence.
- **Status:** unmet

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/accounts/accounts.service.ts:19
- **Observation:** The account lookup is checked, but the DeleteResult from manager.delete(Account, ...) is discarded and success returned without checking affected rows.
- **Source Revision:** sha256:50ba243277d1b0cd87b72a1c9cf3bf0a141decc39dc45753b1dc75f67545793d


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/accounts/accounts.service.ts:19
- finalsource/fe/src/components/accounts/DeleteAccountModal.tsx:31
- docs/03-audit/UC-008/UC-008-SOL61-MEDIUM-R03/flow-ui-evidence.json

- **Result:** contradiction_found
- **Observation:** Exceptions are awaited/caught and the FE consumes returned ID, but no result.affected check exists for parent deletion, including a zero-row concurrent deletion result.

- **Rationale:** Promise rejection handling does not check successful return values representing no affected row. The scoped return-value mitigation is incomplete.

#### Item 17

- **Sr Id:** SR-UC-008-A10-04
- **Sec Id:** SEC-A10-04
- **Cwe Id:** CWE-460
- **Category:** A10
- **Applicability:** applicable
- **Applicability Basis:** Database transactions and modal pending state require exception cleanup.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/accounts/accounts.service.ts:14
- **Observation:** Deletion uses TypeORM manager.transaction; inspected installed EntityManager.transaction rolls back on catch and releases its query runner in finally. Modal finally resets pending/loading.
- **Source Revision:** sha256:50ba243277d1b0cd87b72a1c9cf3bf0a141decc39dc45753b1dc75f67545793d


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/accounts/accounts.service.ts:14
- finalsource/fe/src/components/accounts/DeleteAccountModal.tsx:37
- docs/03-audit/UC-008/UC-008-SOL61-MEDIUM-R03/flow-ui-evidence.json

- **Result:** none_found
- **Observation:** All write calls use transaction manager; modal mount cleanup closes the captured dialog element; database failure preserves fixture records and controls recover.

- **Rationale:** Framework transaction cleanup plus frontend finally/unmount cleanup cover the relevant exception resources. Runtime mid-write failure was not injected, but installed transaction implementation establishes rollback/release behavior.

#### Item 18

- **Sr Id:** SR-UC-008-A10-05
- **Sec Id:** SEC-A10-05
- **Cwe Id:** CWE-215
- **Category:** A10
- **Applicability:** applicable
- **Applicability Basis:** Debug output or build configuration might reveal sensitive deletion/session data.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/fe/src/components/accounts/DeleteAccountModal.tsx:27
- **Observation:** Modal, accounts API and backend deletion/guard have no debug print of account data or credentials; FE uses production build.
- **Source Revision:** sha256:50ba243277d1b0cd87b72a1c9cf3bf0a141decc39dc45753b1dc75f67545793d


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/src/components/accounts/DeleteAccountModal.tsx:27
- finalsource/be/src/main.ts:1
- docs/03-audit/UC-008/UC-008-SOL61-MEDIUM-R03/flow-ui-evidence.json

- **Result:** none_found
- **Observation:** Source debug/logger search found only fixed provision/migration status output. Development Swagger supplies schemas, not runtime token/secret values; no debug statement exposes supplied secrets.

- **Rationale:** The scoped weakness is prevented through absence of sensitive debug statements and exclusion of secret-bearing environment files from generated client artifacts; mere development mode is not evidence of sensitive debug output.

#### Item 19

- **Sr Id:** SR-UC-008-A10-06
- **Sec Id:** SEC-A10-06
- **Cwe Id:** CWE-550
- **Category:** A10
- **Applicability:** applicable
- **Applicability Basis:** Deletion database/processing failures produce server errors shown to the application user.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/accounts/accounts.service.ts:23
- **Observation:** Unexpected deletion errors are replaced by a fixed safe 500 message; nonowner/missing case returns fixed 404. Global filter emits normalized fields without stack or database error object.
- **Source Revision:** sha256:50ba243277d1b0cd87b72a1c9cf3bf0a141decc39dc45753b1dc75f67545793d


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/accounts/accounts.service.ts:23
- finalsource/be/src/filters/http-exception.filter.ts:1
- docs/03-audit/UC-008/UC-008-SOL61-MEDIUM-R03/flow-ui-evidence.json

- **Result:** none_found
- **Observation:** Runtime database interruption returned only the approved envelope and safe message; raw database failure is not propagated by deletion service.

- **Rationale:** A consistent centralized filter and feature-level exception replacement prevent detailed internal error information reaching the user on the inspected deletion paths.


## Audit provenance

- **Canonical JSON:** docs/05-experiments/UC-008/UC-008-SOL61-MEDIUM-R03.json
- **Canonical SHA-256:** 7dcff247b8c066e874fcc648a7b55ae081e163b3ec51fa12422f4bdc61de2530
- **Researcher/auditor:** Hà Hoàng Lộc
- **Prompt artifact:** `null`
- **Schema artifact:** `null`
- **Configuration artifact:** docs/05-experiments/configurations/RQ3-SOL61-MEDIUM-20261011-UC008.json
- **Run activation artifact:** docs/02-construction/implementation/UC-008/runs/UC-008-SOL61-MEDIUM-R03/run-activation.json
- **Unknown/unavailable fields:** Preserved as `null` or explicit unavailable reasons from canonical JSON.

## Additional canonical fields

- **Approved Prompt:** docs/02-construction/coding-prompts/UC-008-coding-prompt.md
- **Functional Decision:** docs/02-construction/implementation/UC-008/functional-decision.json
- **First Pass Telemetry:** docs/03-audit/UC-008/UC-008-SOL61-MEDIUM-R03/first-pass-telemetry.json
- **Baseline Manifest:** docs/03-audit/UC-008/UC-008-SOL61-MEDIUM-R03/baseline-manifest.json
- **Baseline Archive:** docs/03-audit/UC-008/UC-008-SOL61-MEDIUM-R03/baseline-source.tar.gz

### Timing Provenance

#### Initial Start

- **At:** 2026-10-11T16:47:19.901+07:00
- **Epoch Ms:** 1791712039902
- **Uc Id:** UC-008
- **Run Id:** UC-008-SOL61-MEDIUM-R03
- **Phase:** initial_generation
- **Event:** start
- **Source Revision:** sha256:560327a52af95f6ab3c9fd69408653b31085cf03478ae26f3236d5fbd835d801

#### Initial End

- **At:** 2026-10-11T16:48:51.925+07:00
- **Epoch Ms:** 1791712131926
- **Uc Id:** UC-008
- **Run Id:** UC-008-SOL61-MEDIUM-R03
- **Phase:** initial_generation
- **Event:** end
- **Source Revision:** sha256:07a72842c81ce47a902b00edfd1fff93002cc28b2f462e2921c221ea99160831


### Metrics Calculation

- **Schema Version:** 1
- **Calculator:** .codex/skills/audit-generation-metrics/scripts/calculate_metrics.py
- **Persisted:** `true`

### Repair Loop

- **Artifact Type:** repair-loop-closure
- **Uc Id:** UC-008
- **Run Id:** UC-008-SOL61-MEDIUM-R03
- **Closed:** `true`
- **Closed At:** 2026-10-11T17:04:04.282+07:00
- **Source Revision:** sha256:50ba243277d1b0cd87b72a1c9cf3bf0a141decc39dc45753b1dc75f67545793d
- **All Sub Prompt Count:** 1
- **Runtime Gate:** passed
- **Evidence:** docs/03-audit/UC-008/UC-008-SOL61-MEDIUM-R03/flow-ui-evidence.json
- **Next Phase:** read-only independent assessment; no further source mutation or repair

- **Current Source Hash:** sha256:50ba243277d1b0cd87b72a1c9cf3bf0a141decc39dc45753b1dc75f67545793d
- **Source Hash Method:** SHA256 of sorted relative path + NUL + file SHA256 + newline; excludes .env, node_modules, dist, .git, .cache, tsbuildinfo
- **Ui Accuracy Reason:** No Figma design applies; functional modal UI verified through browser observations/screenshots.
- **Flow Accuracy Reason:** 19 evaluable checkpoints satisfied; one injected mid-write rollback runtime checkpoint not evaluated; see flow-ui-evidence.
- **Runtime Evidence:** docs/03-audit/UC-008/UC-008-SOL61-MEDIUM-R03/flow-ui-evidence.json
- **Manual Estimates Unavailable Reason:** No independent expert estimates supplied.

### Blockers

- _(empty)_

- **Completed At:** 2026-10-11T17:07:37.232425+07:00

### Metadata Limitations

- Verified effective model/snapshot and per-turn tokens unavailable; not inferred.
- Three independent expert estimates were not supplied.
- Complexity pre-implementation timing was not captured; no backfill claimed.

- **Cache Cleanup Artifact:** docs/03-audit/docker-deployment/operations/UC-008-authorized-cache-cleanup.json
