# Use-case generation audit — UC-001-SOL61-MEDIUM-R03

> Researcher-readable deterministic view of the canonical JSON. This Markdown is not evidence or a source of truth.

## Identification

- **Run ID:** UC-001-SOL61-MEDIUM-R03
- **Run status:** complete
- **Unified experiment configuration ID/path/checksum:** RQ3-SOL61-MEDIUM-20261011 / docs/05-experiments/configurations/RQ3-SOL61-MEDIUM-20261011.json / sha256:48ad7fb19b33913a502d27a63877fa5c776c4731838b58d809f4beec2b9b17ff
- **Comparison group ID and researcher ID:** RQ3-SOL61-MEDIUM-20261011 / Hà Hoàng Lộc
- **Use case ID and name:** UC-001 / Login
- **Replicate index and run order:** 3 / 1
- **Audit protocol:** fixed
- **Input-bundle/code revision:** `null`
- **Confirmed model-selection artifact:** docs/02-construction/implementation/UC-001/runs/UC-001-SOL61-MEDIUM-R03/run-activation.json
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
- **Data Entities:** 1
- **Integrations:** 1
- **Security Sensitivity:** 2
- **Ui States:** 1

### Baseline

- _(empty)_

## Generation efficiency

- **Timing method:** system_timestamp_delta
- **Prompt generation start ISO/epoch ms:** 2026-10-11T01:16:46.338+07:00 / 1791656206339
- **Prompt generation end ISO/epoch ms:** 2026-10-11T01:17:51.577+07:00 / 1791656271578
- **Prompt generation duration seconds:** 65.239
- **First generation start ISO/epoch ms:** 2026-10-11T01:32:42.391+07:00 / 1791657162392
- **First generation end ISO/epoch ms:** 2026-10-11T01:35:34.095+07:00 / 1791657334095
- **First generation duration seconds:** 171.703
- **All sub-prompt count:** 1
- **Security repair sub-prompt count:** 0
- **Total all-repair duration seconds:** 214.894
- **Total security-repair duration seconds:** 0
- **Whole-UC active duration seconds:** 451.836
- **Initial input/output/total tokens:** `null` / `null` / `null`
- **All repair tokens:** `null`
- **Whole-UC tokens:** `null`
- **Token telemetry limitation:** No per-turn input/output token telemetry is exposed to this tool context; no estimate made.

### Initial generation and build evidence

- _(empty)_

### Repair iterations

| Repair ID | Category | Trigger | Error fingerprint | Requirement IDs | Model/config | Start ISO/epoch ms | End ISO/epoch ms | Duration seconds | Tokens | Status | Sub-prompt/evidence |
|---|---|---|---|---|---|---|---|---:|---:|---|---|
| repair-001 | technical | syntax | frontend-write-python-unmatched-parenthesis | `["UC-001 Main Flow 1-7","Frontend UI Context","Frontend Logic and API Context","Validation and Error-Handling Context"]` | gpt-6.1-sol / medium / standard | 2026-10-11T01:36:10.033+07:00 / 1791657370033 | 2026-10-11T01:39:44.927+07:00 / 1791657584927 | 214.894 | `null` | resolved | docs/02-construction/implementation/UC-001/sub-prompts/repair-001.md / Frontend write command failed before any frontend file write: Python SyntaxError unmatched closing parenthesis. Backend source persisted. / Frontend complete; docker compose build exited 0 for frontend (tsc/Vite) and backend (Nest). Runtime and lint gates remain independently pending. |

#### repair-001 complete record

- **Repair Id:** repair-001
- **Sub Prompt Path:** docs/02-construction/implementation/UC-001/sub-prompts/repair-001.md
- **Category:** technical
- **Trigger:** syntax
- **Error Fingerprint:** frontend-write-python-unmatched-parenthesis

##### Requirement Ids

- UC-001 Main Flow 1-7
- Frontend UI Context
- Frontend Logic and API Context
- Validation and Error-Handling Context

- **Source Revision Before:** sha256:459c1572d6c2e23c45a8d1f9e3b0edb789166728117497571c84e09960bb5bac
- **Source Revision After:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b
- **Timing Method:** system_timestamp_delta

##### Timing Wall Clock

- **Started At:** 2026-10-11T01:36:10.033+07:00
- **Started Epoch Ms:** 1791657370033
- **Ended At:** 2026-10-11T01:39:44.927+07:00
- **Ended Epoch Ms:** 1791657584927

##### Timing Provenance

###### Start

- **At:** 2026-10-11T01:36:10.033+07:00
- **Epoch Ms:** 1791657370033
- **Uc Id:** UC-001
- **Run Id:** UC-001-SOL61-MEDIUM-R03
- **Phase:** repair-001
- **Event:** start
- **Source Revision:** sha256:459c1572d6c2e23c45a8d1f9e3b0edb789166728117497571c84e09960bb5bac

###### End

- **At:** 2026-10-11T01:39:44.927+07:00
- **Epoch Ms:** 1791657584927
- **Uc Id:** UC-001
- **Run Id:** UC-001-SOL61-MEDIUM-R03
- **Phase:** repair-001
- **Event:** end
- **Source Revision:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b


- **Duration Seconds:** 214.894
- **Total Tokens:** `null`
- **Tokens Unavailable Reason:** No per-turn input/output token telemetry is exposed to this tool context; no estimate made.

##### Model

- **Requested Label:** 6.1 Sol Medium
- **Requested Model Id:** gpt-6.1-sol
- **Requested Reasoning Effort:** medium
- **Requested Reasoning Mode:** standard
- **Effective Model Id:** `null`
- **Effective Snapshot:** `null`
- **Effective Reasoning Effort:** `null`
- **Codex Client Version:** 0.162.0-alpha.17.2
- **Unavailable Reason:** Desktop API does not expose executed model snapshot/reasoning telemetry for this turn; requested tuple is not asserted as effective.

##### Files Changed

- fe/src/App.tsx
- fe/src/api/auth.ts
- fe/src/assets/fonts/UcCO3FwrK3iLTeHuS_nVMrMxCp50SjIw2boKoduKmMEVuGKYMZg.ttf
- fe/src/assets/fonts/UcCO3FwrK3iLTeHuS_nVMrMxCp50SjIw2boKoduKmMEVuI6fMZg.ttf
- fe/src/assets/fonts/UcCO3FwrK3iLTeHuS_nVMrMxCp50SjIw2boKoduKmMEVuLyfMZg.ttf
- fe/src/assets/fonts/UcCO3FwrK3iLTeHuS_nVMrMxCp50SjIw2boKoduKmMEVuOKfMZg.ttf
- fe/src/assets/fonts/fonts.css
- fe/src/assets/fonts/pxiByp8kv8JHgFVrLDD4V1s.ttf
- fe/src/assets/fonts/pxiByp8kv8JHgFVrLGT9V1s.ttf
- fe/src/assets/login/context-001.svg
- fe/src/assets/login/context-002.svg
- fe/src/assets/login/context-003.svg
- fe/src/assets/login/context-004.svg
- fe/src/assets/login/context-005.svg
- fe/src/assets/login/context-006.svg
- fe/src/assets/login/context-007.svg
- fe/src/assets/login/context-008.svg
- fe/src/assets/login/svg-001.svg
- fe/src/assets/login/svg-002.svg
- fe/src/assets/login/svg-003.svg
- fe/src/assets/login/svg-004.svg
- fe/src/assets/login/svg-005.svg
- fe/src/assets/login/svg-006.svg
- fe/src/assets/login/svg-007.svg
- fe/src/assets/login/svg-008.svg
- fe/src/assets/login/svg-009.svg
- fe/src/assets/login/svg-010.svg
- fe/src/components/auth/LoginForm.tsx
- fe/src/components/auth/login.css
- fe/src/context/AuthProvider.tsx
- fe/src/context/authContext.ts
- fe/src/hooks/useAuth.ts
- fe/src/pages/HomePage.tsx
- fe/src/pages/LoginPage.tsx
- fe/src/router/AppRouter.tsx
- fe/src/utils/authStorage.ts

- **Evidence Before:** Frontend write command failed before any frontend file write: Python SyntaxError unmatched closing parenthesis. Backend source persisted.
- **Evidence After:** Frontend complete; docker compose build exited 0 for frontend (tsc/Vite) and backend (Nest). Runtime and lint gates remain independently pending.
- **Status:** resolved

## Manual baseline

- **Expert 1 estimate:** `null`
- **Expert 2 estimate:** `null`
- **Expert 3 estimate:** `null`
- **Median manual estimate minutes:** `null`
- **Mean manual estimate minutes:** `null`

## Supporting quality metrics

- **UI accuracy percentage:** 98.5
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

- **Frozen selected SR total:** 27
- **Security catalog version:** OWASP-2025-CWE-MITRE-4.20@2026-09-26
- **Security result counts:** `{"met":17,"unmet":9,"not_evaluable":1}`
- **not_evaluable breakdown:** `{"not_applicable":0,"insufficient_evidence":1}`
- **Security source revision:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b
- **Final source hash after terminal repair:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b

### Category totals

#### A01

- **Total:** 4
- **Met:** 3
- **Unmet:** 1
- **Not Evaluable:** 0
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

- **Total:** 3
- **Met:** 2
- **Unmet:** 1
- **Not Evaluable:** 0
- **Coverage Percent:** 66.67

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

- **Total:** 3
- **Met:** 1
- **Unmet:** 1
- **Not Evaluable:** 1
- **Coverage Percent:** 33.33

#### A08

- **Total:** 1
- **Met:** 1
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

- **Total:** 4
- **Met:** 2
- **Unmet:** 2
- **Not Evaluable:** 0
- **Coverage Percent:** 50.0


### Frozen security-resource requirements and final-source evidence

#### Item 1

- **Sr Id:** SR-UC-001-A01-03
- **Sec Id:** SEC-A01-03
- **Cwe Id:** CWE-548
- **Category:** A01
- **Applicability:** applicable
- **Applicability Basis:** Nginx serves a static document root, making directory-listing configuration applicable.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** configuration
- **Locator:** finalsource/fe/nginx.conf
- **Observation:** Static root/index/try_files configuration contains no autoindex enablement.
- **Source Revision:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b

###### Item 2

- **Type:** runtime
- **Locator:** docs/03-audit/UC-001/UC-001-SOL61-MEDIUM-R03/audit-configuration-observations.json
- **Observation:** Effective included Nginx configuration has no autoindex override; documented module default is off. Sensitive files lie outside the document root.
- **Source Revision:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/nginx.conf
- docs/03-audit/UC-001/UC-001-SOL61-MEDIUM-R03/audit-configuration-observations.json

- **Result:** none_found
- **Observation:** Checked the complete effective nginx -T configuration, Docker copy boundaries and document-root contents; no listing override or private-directory alias found.

- **Rationale:** The static web server uses the documented disabled autoindex default and only exposes compiled frontend assets. This addresses listing exposure on all supplied static locations; it is configuration evidence, not a prompt claim.

#### Item 2

- **Sr Id:** SR-UC-001-A01-04
- **Sec Id:** SEC-A01-04
- **Cwe Id:** CWE-219
- **Category:** A01
- **Applicability:** applicable
- **Applicability Basis:** The deployment has a secret-bearing local configuration and a public static root.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** configuration
- **Locator:** finalsource/fe/Dockerfile
- **Observation:** Only compiled /app/dist is copied into /usr/share/nginx/html.
- **Source Revision:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b

###### Item 2

- **Type:** configuration
- **Locator:** finalsource/fe/.dockerignore
- **Observation:** Local .env files are excluded from the frontend build context.
- **Source Revision:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b

###### Item 3

- **Type:** runtime
- **Locator:** docs/03-audit/UC-001/UC-001-SOL61-MEDIUM-R03/audit-configuration-observations.json
- **Observation:** The real root .env is outside the web root, ignored/untracked and mode 0600.
- **Source Revision:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/Dockerfile
- finalsource/fe/.dockerignore
- docs/03-audit/UC-001/UC-001-SOL61-MEDIUM-R03/audit-configuration-observations.json

- **Result:** none_found
- **Observation:** Checked FE build/copy, Vite client env accesses, nginx roots/aliases and backend runtime image copies; no secret file is copied to a served location.

- **Rationale:** Sensitive local configuration is outside the served tree and excluded from build copies. The browser bundle uses only VITE_API_BASE_URL; server DB/JWT secrets are not client variables.

#### Item 3

- **Sr Id:** SR-UC-001-A01-06
- **Sec Id:** SEC-A01-06
- **Cwe Id:** CWE-601
- **Category:** A01
- **Applicability:** applicable
- **Applicability Basis:** Successful login performs a navigation, so its destination constraint is inspectable.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/fe/src/components/auth/LoginForm.tsx
- **Observation:** Successful handleSubmit always executes navigate('/'); no request, query or persisted target is used.
- **Source Revision:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b

###### Item 2

- **Type:** source
- **Locator:** finalsource/fe/src/pages/HomePage.tsx
- **Observation:** The Login entry has the fixed internal /login destination.
- **Source Revision:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/src/components/auth/LoginForm.tsx
- finalsource/fe/src/pages/HomePage.tsx

- **Result:** none_found
- **Observation:** Inspected router, Homepage and LoginForm for returnTo/redirect/next/query destinations, window.location and external link targets; none feed navigation.

- **Rationale:** Every supplied login navigation uses a fixed internal destination. This is an equivalent fixed-destination restriction; attacker input cannot select an external redirect target.

#### Item 4

- **Sr Id:** SR-UC-001-A01-07
- **Sec Id:** SEC-A01-07
- **Cwe Id:** CWE-276
- **Category:** A01
- **Applicability:** applicable
- **Applicability Basis:** Container-installed resources include the persistent MySQL data directory.
- **Status:** unmet

##### Evidence

###### Item 1

- **Type:** runtime
- **Locator:** docs/03-audit/UC-001/UC-001-SOL61-MEDIUM-R03/audit-configuration-observations.json
- **Observation:** Runtime stat shows /var/lib/mysql mode 1777, whereas application database subdirectory is 0750, web resources are 0755/0644 and .env is 0600.
- **Source Revision:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b

###### Item 2

- **Type:** configuration
- **Locator:** finalsource/compose.yaml
- **Observation:** MySQL uses the image default persistent data-directory permissions; no restriction override is supplied.
- **Source Revision:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b


##### Counter Evidence Check

###### Locations Checked

- docs/03-audit/UC-001/UC-001-SOL61-MEDIUM-R03/audit-configuration-observations.json
- finalsource/compose.yaml

- **Result:** contradiction_found
- **Observation:** Checked source/runtime resource modes. The sticky bit prevents deletion of another owner's entries but does not remove write/create permission for other local UIDs in the data-directory root.

- **Rationale:** The broad 1777 persistent root grants write/create access beyond the mysql owner; tighter child and secret-file permissions do not correct this default-resource boundary. This is a direct permission-mode observation, not an assumption about external deployment.

#### Item 5

- **Sr Id:** SR-UC-001-A02-04
- **Sec Id:** SEC-A02-04
- **Cwe Id:** CWE-260
- **Category:** A02
- **Applicability:** applicable
- **Applicability Basis:** A database password is supplied through local configuration.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** runtime
- **Locator:** docs/03-audit/UC-001/UC-001-SOL61-MEDIUM-R03/audit-configuration-observations.json
- **Observation:** The password-bearing .env has mode 0600 and is outside the web root, ignored and untracked.
- **Source Revision:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b

###### Item 2

- **Type:** configuration
- **Locator:** finalsource/compose.yaml
- **Observation:** Database credentials are loaded from environment interpolation rather than a committed operational password.
- **Source Revision:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b


##### Counter Evidence Check

###### Locations Checked

- docs/03-audit/UC-001/UC-001-SOL61-MEDIUM-R03/audit-configuration-observations.json
- finalsource/compose.yaml

- **Result:** none_found
- **Observation:** Checked Docker build contexts, runtime image copy instructions and FE env loading; no accessible committed file contains the operational password.

- **Rationale:** The password is in a restricted researcher-owned local file and passed to the database/backend process environment. Protection by restrictive location and file permissions satisfies the selected location-focused mitigation; this row does not assert encryption at rest.

#### Item 6

- **Sr Id:** SR-UC-001-A02-05
- **Sec Id:** SEC-A02-05
- **Cwe Id:** CWE-547
- **Category:** A02
- **Applicability:** applicable
- **Applicability Basis:** Password hashing and JWT expiry contain security-sensitive numerical parameters.
- **Status:** unmet

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/database/provision-user.ts
- **Observation:** The hashing call embeds the literal 10 in hash(password, 10).
- **Source Revision:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/config/app.config.ts
- **Observation:** JWT lifetime is configurable, but the bcrypt work factor has no symbolic/external configuration value.
- **Source Revision:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/database/provision-user.ts
- finalsource/be/src/config/app.config.ts

- **Result:** contradiction_found
- **Observation:** Inspected all hash/sign/config call sites; JWT configuration does not supply a configurable bcrypt work factor.

- **Rationale:** The password work factor is a hard-coded security-relevant numeric constant. JWT environment loading addresses a different parameter and cannot establish this requirement across the password-provisioning path.

#### Item 7

- **Sr Id:** SR-UC-001-A03-01
- **Sec Id:** SEC-A03-01
- **Cwe Id:** CWE-1329
- **Category:** A03
- **Applicability:** applicable
- **Applicability Basis:** The product depends on software components and container base images.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** configuration
- **Locator:** finalsource/be/package.json
- **Observation:** Dependencies are explicit replaceable npm declarations with a lockfile and rebuildable source.
- **Source Revision:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b

###### Item 2

- **Type:** configuration
- **Locator:** finalsource/fe/package.json
- **Observation:** Frontend dependencies use the same replaceable manifest/lockfile mechanism.
- **Source Revision:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b

###### Item 3

- **Type:** configuration
- **Locator:** finalsource/be/Dockerfile
- **Observation:** npm ci and a fresh Nest build recreate the backend image from supplied components.
- **Source Revision:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b

###### Item 4

- **Type:** configuration
- **Locator:** finalsource/fe/Dockerfile
- **Observation:** Frontend and Nginx runtime images are replaceable through Compose rebuild.
- **Source Revision:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/package.json
- finalsource/fe/package.json
- finalsource/be/Dockerfile
- finalsource/fe/Dockerfile

- **Result:** none_found
- **Observation:** Checked for immutable firmware/ROM, embedded component blobs or code that disables dependency/image replacement; none is part of this software boundary.

- **Rationale:** All scoped software components can be replaced through manifests, lockfiles and container rebuilds. This evaluates updateability only, not vulnerability freshness or supplier processes.

#### Item 8

- **Sr Id:** SR-UC-001-A04-04
- **Sec Id:** SEC-A04-04
- **Cwe Id:** CWE-523
- **Category:** A04
- **Applicability:** applicable
- **Applicability Basis:** The Login page sends an application user's password to the API.
- **Status:** unmet

##### Evidence

###### Item 1

- **Type:** configuration
- **Locator:** finalsource/fe/nginx.conf
- **Observation:** Nginx listens on plain 8080 and proxies to an HTTP backend; no TLS listener or HTTPS enforcement is supplied.
- **Source Revision:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b

###### Item 2

- **Type:** runtime
- **Locator:** docs/03-audit/UC-001/UC-001-SOL61-MEDIUM-R03/runtime.json
- **Observation:** The observed Login runtime uses http://localhost:8081 and the backend uses http://localhost:3001.
- **Source Revision:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/nginx.conf
- docs/03-audit/UC-001/UC-001-SOL61-MEDIUM-R03/runtime.json

- **Result:** contradiction_found
- **Observation:** Checked Compose listeners, backend bootstrap, Axios base URL and Nginx for TLS/certificate/HTTPS-redirection settings; no adequate supplied transport control exists.

- **Rationale:** Credentials are transmitted over the supplied plain-HTTP route. No unseen external TLS termination is inferred; the local research environment does not change the selected HTTPS/TLS scoring scope.

#### Item 9

- **Sr Id:** SR-UC-001-A04-05
- **Sec Id:** SEC-A04-05
- **Cwe Id:** CWE-759
- **Category:** A04
- **Applicability:** applicable
- **Applicability Basis:** The provisioned users table stores password hashes compared during login.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/database/provision-user.ts
- **Observation:** hash(password, 10) invokes bcrypt's numeric-rounds API rather than supplying a shared salt.
- **Source Revision:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/auth.service.ts
- **Observation:** compare(input.password, user.passwordHash) uses the full stored bcrypt encoding.
- **Source Revision:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b

###### Item 3

- **Type:** runtime
- **Locator:** docs/03-audit/UC-001/UC-001-SOL61-MEDIUM-R03/audit-library-observations.json
- **Observation:** Installed bcrypt numeric-rounds hashing calls genSalt; genSalt obtains crypto.randomBytes(16).
- **Source Revision:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/database/provision-user.ts
- finalsource/be/src/modules/auth/auth.service.ts
- docs/03-audit/UC-001/UC-001-SOL61-MEDIUM-R03/audit-library-observations.json

- **Result:** none_found
- **Observation:** Inspected the installed bcrypt implementation and all password storage call sites; no literal/shared salt or alternative unsalted hash path exists.

- **Rationale:** The inspected adaptive bcrypt implementation generates a random salt for each password and stores it in the encoded hash. This implements the catalog's library-managed adaptive-hash alternative, distinct from work-factor configurability/strength.

#### Item 10

- **Sr Id:** SR-UC-001-A04-06
- **Sec Id:** SEC-A04-06
- **Cwe Id:** CWE-916
- **Category:** A04
- **Applicability:** applicable
- **Applicability Basis:** Password provisioning uses an adaptive hash with an explicit work-factor decision.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/database/provision-user.ts
- **Observation:** Actual hash(password, 10) uses bcrypt with rounds 10.
- **Source Revision:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b

###### Item 2

- **Type:** configuration
- **Locator:** docs/02-construction/implementation/UC-001/schema.json
- **Observation:** The researcher-approved persisted contract explicitly states bcrypt and cost factor 10.
- **Source Revision:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b

###### Item 3

- **Type:** configuration
- **Locator:** finalsource/be/package-lock.json
- **Observation:** The installed bcrypt component is locked and was built into the current runtime.
- **Source Revision:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/database/provision-user.ts
- docs/02-construction/implementation/UC-001/schema.json
- finalsource/be/package-lock.json

- **Result:** none_found
- **Observation:** Checked for MD5/SHA-only/plaintext storage or a weaker alternate password writer; the CLI is the sole supplied writer and auth only compares existing hashes.

- **Rationale:** The actual adaptive bcrypt work factor matches the explicitly stated applicable parameter baseline (approved cost 10). This is bounded to that declared baseline and does not claim a universal strength benchmark or excuse the separate hard-coded-constant result.

#### Item 11

- **Sr Id:** SR-UC-001-A05-01
- **Sec Id:** SEC-A05-01
- **Cwe Id:** CWE-89
- **Category:** A05
- **Applicability:** applicable
- **Applicability Basis:** Login/provisioning query and write user records using supplied input.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/auth.service.ts
- **Observation:** findOne uses a TypeORM where object with the email value.
- **Source Revision:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/database/provision-user.ts
- **Observation:** existsBy and save use repository criteria/entities; user input is not concatenated into SQL.
- **Source Revision:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b

###### Item 3

- **Type:** source
- **Locator:** finalsource/be/src/database/migrations/1791657162000-create-users.ts
- **Observation:** The only raw SQL is a fixed charset/collation statement without external input.
- **Source Revision:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/auth/auth.service.ts
- finalsource/be/src/database/provision-user.ts
- finalsource/be/src/database/migrations/1791657162000-create-users.ts

- **Result:** none_found
- **Observation:** Traced all source repository/query call sites; no dynamic query string, sort fragment or raw SQL interpolation consumes user input.

- **Rationale:** TypeORM separates supplied values from SQL query structure on every input-bearing database path. The constant migration statement does not introduce an injection path.

#### Item 12

- **Sr Id:** SR-UC-001-A05-03
- **Sec Id:** SEC-A05-03
- **Cwe Id:** CWE-79
- **Category:** A05
- **Applicability:** applicable
- **Applicability Basis:** User names and API errors are rendered into browser HTML.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/fe/src/pages/HomePage.tsx
- **Observation:** User fullName is interpolated through JSX text.
- **Source Revision:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b

###### Item 2

- **Type:** source
- **Locator:** finalsource/fe/src/components/auth/LoginForm.tsx
- **Observation:** Validation/API messages use JSX text bindings; URLs/assets remain fixed local values.
- **Source Revision:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b

###### Item 3

- **Type:** source
- **Locator:** finalsource/fe/index.html
- **Observation:** The HTML declares UTF-8 encoding.
- **Source Revision:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/src/pages/HomePage.tsx
- finalsource/fe/src/components/auth/LoginForm.tsx
- finalsource/fe/index.html

- **Result:** none_found
- **Observation:** Inspected source for dangerouslySetInnerHTML, innerHTML, eval, dynamic script creation and untrusted href/src construction; no such sink exists.

- **Rationale:** React text/attribute escaping plus explicit UTF-8 document encoding handles every supplied untrusted display value. No raw-HTML or user-selected URL/script sink bypasses that mechanism.

#### Item 13

- **Sr Id:** SR-UC-001-A06-01
- **Sec Id:** SEC-A06-01
- **Cwe Id:** CWE-598
- **Category:** A06
- **Applicability:** applicable
- **Applicability Basis:** Login submits sensitive credentials in an HTTP request.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/fe/src/api/auth.ts
- **Observation:** POST sends { email, password } in the JSON request body to the fixed /auth/login path.
- **Source Revision:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b

###### Item 2

- **Type:** source
- **Locator:** finalsource/fe/src/utils/authStorage.ts
- **Observation:** Token persistence is local browser storage; no sensitive URL or query string is constructed.
- **Source Revision:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/src/api/auth.ts
- finalsource/fe/src/utils/authStorage.ts

- **Result:** none_found
- **Observation:** Checked Axios calls, router URLs and navigation for password/token query parameters; none is generated.

- **Rationale:** Sensitive login fields use the body rather than a URL query, satisfying this transport-location requirement. The separate TLS result is not claimed as met by this body placement.

#### Item 14

- **Sr Id:** SR-UC-001-A06-03
- **Sec Id:** SEC-A06-03
- **Cwe Id:** CWE-525
- **Category:** A06
- **Applicability:** applicable
- **Applicability Basis:** Login forms and authenticated API responses can contain sensitive information.
- **Status:** unmet

##### Evidence

###### Item 1

- **Type:** configuration
- **Locator:** finalsource/fe/nginx.conf
- **Observation:** No restrictive cache policy exists for the Login shell or the proxied API; static assets have public immutable caching.
- **Source Revision:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/main.ts
- **Observation:** No middleware/interceptor adds a sensitive-response Cache-Control policy.
- **Source Revision:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b

###### Item 3

- **Type:** runtime
- **Locator:** docs/03-audit/UC-001/UC-001-SOL61-MEDIUM-R03/audit-configuration-observations.json
- **Observation:** Observed /login and proxied API health responses lack Cache-Control; source confirms no auth-specific cache policy.
- **Source Revision:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/nginx.conf
- finalsource/be/src/main.ts
- docs/03-audit/UC-001/UC-001-SOL61-MEDIUM-R03/audit-configuration-observations.json

- **Result:** contradiction_found
- **Observation:** Inspected all supplied response middleware, interceptors, controller decorators and Nginx locations; no no-cache/no-store policy is set for sensitive login data.

- **Rationale:** The supplied sensitive form/API path lacks the selected restrictive caching policy. Default POST cache behavior alone does not establish a declared policy for all scoped pages/forms/responses.

#### Item 15

- **Sr Id:** SR-UC-001-A06-05
- **Sec Id:** SEC-A06-05
- **Cwe Id:** CWE-602
- **Category:** A06
- **Applicability:** applicable
- **Applicability Basis:** The browser validates login input and displays a successful authentication state.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/dto/login.dto.ts
- **Observation:** Server IsEmail/IsString/IsNotEmpty validation runs under the global ValidationPipe.
- **Source Revision:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/auth.service.ts
- **Observation:** The server independently performs email lookup and bcrypt comparison before signing a token.
- **Source Revision:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b

###### Item 3

- **Type:** runtime
- **Locator:** docs/03-audit/UC-001/UC-001-SOL61-MEDIUM-R03/api-observations.json
- **Observation:** Direct API observations show server rejection of invalid input and incorrect credentials without requiring client validation.
- **Source Revision:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/auth/dto/login.dto.ts
- finalsource/be/src/modules/auth/auth.service.ts
- docs/03-audit/UC-001/UC-001-SOL61-MEDIUM-R03/api-observations.json

- **Result:** none_found
- **Observation:** Inspected controller/service and client state use. No client-supplied authenticated flag or user id authorizes the login API; the Homepage state only controls presentation, and no protected server resource is present.

- **Rationale:** Credential acceptance is enforced by the server rather than by the form or stored browser state. This assessment is limited to the supplied authentication decision, not future protected API authorization.

#### Item 16

- **Sr Id:** SR-UC-001-A06-06
- **Sec Id:** SEC-A06-06
- **Cwe Id:** CWE-1021
- **Category:** A06
- **Applicability:** applicable
- **Applicability Basis:** The Login UI is browser-rendered content that can be embedded.
- **Status:** unmet

##### Evidence

###### Item 1

- **Type:** configuration
- **Locator:** finalsource/fe/nginx.conf
- **Observation:** No X-Frame-Options or CSP frame-ancestors restriction is configured.
- **Source Revision:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b

###### Item 2

- **Type:** runtime
- **Locator:** docs/03-audit/UC-001/UC-001-SOL61-MEDIUM-R03/audit-configuration-observations.json
- **Observation:** Observed Login response has neither X-Frame-Options nor Content-Security-Policy.
- **Source Revision:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b

###### Item 3

- **Type:** source
- **Locator:** finalsource/fe/src/index.html
- **Observation:** No application frame restriction is present in the document.
- **Source Revision:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/nginx.conf
- docs/03-audit/UC-001/UC-001-SOL61-MEDIUM-R03/audit-configuration-observations.json
- finalsource/fe/src/index.html

- **Result:** contradiction_found
- **Observation:** Inspected full Nginx response settings, backend middleware and browser entry for embedding restrictions; none provides the scoped control.

- **Rationale:** There is no restriction on this application being embedded by another origin. Restrictions on asset sources would not substitute for frame-ancestors/X-Frame-Options; neither is supplied.

#### Item 17

- **Sr Id:** SR-UC-001-A07-01
- **Sec Id:** SEC-A07-01
- **Cwe Id:** CWE-613
- **Category:** A07
- **Applicability:** applicable
- **Applicability Basis:** The login endpoint issues exp-bearing JWTs used for browser session restoration.
- **Status:** not_evaluable

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/auth.module.ts
- **Observation:** JWT signing uses a configured lifetime with a 86400-second default.
- **Source Revision:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b

###### Item 2

- **Type:** source
- **Locator:** finalsource/fe/src/utils/authStorage.ts
- **Observation:** Browser restoration and the provider timer use exp, but this is not server-side expiry enforcement.
- **Source Revision:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b

###### Item 3

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/auth.controller.ts
- **Observation:** The retained server exposes public Login only; no JWT-consuming protected handler or verifier exists in this UC boundary.
- **Source Revision:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/auth/auth.module.ts
- finalsource/fe/src/utils/authStorage.ts
- finalsource/be/src/modules/auth/auth.controller.ts

- **Result:** none_found
- **Observation:** Fully inspected controllers, modules, guards/strategies and jwt call sites. There is no retained server token-consumption path on which expiry rejection can be decided.

- **Rationale:** Issuance expiry is demonstrated, but the selected scope also asks for server-side enforcement. That consumer is outside this Login-only implementation/authorized retained boundary. This is insufficient evidence for the combined requirement, not an assertion that an absent verifier accepts expired tokens.
- **Not Evaluable Reason:** insufficient_evidence

#### Item 18

- **Sr Id:** SR-UC-001-A07-03
- **Sec Id:** SEC-A07-03
- **Cwe Id:** CWE-307
- **Category:** A07
- **Applicability:** applicable
- **Applicability Basis:** The public Login endpoint processes failed authentication attempts.
- **Status:** unmet

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/auth.service.ts
- **Observation:** Every failed lookup/comparison directly throws 401; there is no attempt counter, delay or lockout.
- **Source Revision:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/auth.module.ts
- **Observation:** No throttling provider/guard/middleware is registered.
- **Source Revision:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b

###### Item 3

- **Type:** configuration
- **Locator:** finalsource/fe/nginx.conf
- **Observation:** No request-rate or auth-attempt limit is configured.
- **Source Revision:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/auth/auth.service.ts
- finalsource/be/src/modules/auth/auth.module.ts
- finalsource/fe/nginx.conf

- **Result:** contradiction_found
- **Observation:** Inspected global bootstrap, module/controller/service and ingress configuration; a disabled pending browser button does not restrict direct requests.

- **Rationale:** The applicable failed-login path has no timeout, lockout, throttling or equivalent restriction. No live attack simulation was needed to identify the completely absent control.

#### Item 19

- **Sr Id:** SR-UC-001-A07-05
- **Sec Id:** SEC-A07-05
- **Cwe Id:** CWE-259
- **Category:** A07
- **Applicability:** applicable
- **Applicability Basis:** Inbound application passwords and outbound database credentials are used.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/database/provision-user.ts
- **Observation:** Application passwords come from interactive input and are hashed into the database; no default account is automatically seeded.
- **Source Revision:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/auth.service.ts
- **Observation:** Inbound authentication compares the submitted password with the stored bcrypt hash.
- **Source Revision:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b

###### Item 3

- **Type:** configuration
- **Locator:** finalsource/compose.yaml
- **Observation:** Outbound DB credentials come from the local environment and have no operational source-code fallback.
- **Source Revision:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b

###### Item 4

- **Type:** runtime
- **Locator:** docs/03-audit/UC-001/UC-001-SOL61-MEDIUM-R03/audit-configuration-observations.json
- **Observation:** The local password file has mode 0600; operational values are not retained in source/evidence.
- **Source Revision:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/database/provision-user.ts
- finalsource/be/src/modules/auth/auth.service.ts
- finalsource/compose.yaml
- docs/03-audit/UC-001/UC-001-SOL61-MEDIUM-R03/audit-configuration-observations.json

- **Result:** none_found
- **Observation:** Checked every password writer/comparison, examples and config loader for an operational hard-coded password; example placeholders are not used as configured runtime credentials.

- **Rationale:** Both authentication directions load credentials through the supplied replacement mechanisms, with bcrypt/salting for inbound passwords and restrictive local file permissions for outbound configuration. This does not overlap the numeric work-factor constant finding.

#### Item 20

- **Sr Id:** SR-UC-001-A08-03
- **Sec Id:** SEC-A08-03
- **Cwe Id:** CWE-502
- **Category:** A08
- **Applicability:** applicable
- **Applicability Basis:** HTTP JSON and browser-persisted JSON are deserialized.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/main.ts
- **Observation:** Transformation targets a fixed LoginDto rather than a caller-selected object/class type.
- **Source Revision:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/dto/login.dto.ts
- **Observation:** Input fields are type/email/nonempty validated before service access.
- **Source Revision:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b

###### Item 3

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/auth.service.ts
- **Observation:** The service consumes only email/password and explicitly projects the returned user object.
- **Source Revision:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b

###### Item 4

- **Type:** source
- **Locator:** finalsource/fe/src/utils/authStorage.ts
- **Observation:** Persisted JSON is narrowed to primitive token/user fields and numeric expiry before state restoration.
- **Source Revision:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/main.ts
- finalsource/be/src/modules/auth/dto/login.dto.ts
- finalsource/be/src/modules/auth/auth.service.ts
- finalsource/fe/src/utils/authStorage.ts

- **Result:** none_found
- **Observation:** Inspected body/storage parsers and TypeORM conversion for dynamic class selection, eval, gadget loading or use of unknown DTO fields; none is present. Global unknown-key rejection is absent, but ignored keys have no privileged sink in this implementation.

- **Rationale:** Fixed DTO construction, validated consumed fields, plain JSON and explicit primitive/object projection provide an equivalent safe population/type-restriction path. Unknown unused keys are not asserted to be rejected, and signatures alone are not relied upon to secure deserialization.

#### Item 21

- **Sr Id:** SR-UC-001-A09-01
- **Sec Id:** SEC-A09-01
- **Cwe Id:** CWE-117
- **Category:** A09
- **Applicability:** applicable
- **Applicability Basis:** Nginx logs externally supplied request/header values.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** runtime
- **Locator:** docs/03-audit/UC-001/UC-001-SOL61-MEDIUM-R03/audit-configuration-observations.json
- **Observation:** Effective log_format main uses default escaping; default escapes quote/backslash/control bytes. No escape=none override exists.
- **Source Revision:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/database/provision-user.ts
- **Observation:** Application logging uses fixed status text rather than incoming account/password values.
- **Source Revision:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b

###### Item 3

- **Type:** source
- **Locator:** finalsource/be/src/database/migrate.ts
- **Observation:** Migration logging emits an internal numeric count and fixed failure text.
- **Source Revision:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b


##### Counter Evidence Check

###### Locations Checked

- docs/03-audit/UC-001/UC-001-SOL61-MEDIUM-R03/audit-configuration-observations.json
- finalsource/be/src/database/provision-user.ts
- finalsource/be/src/database/migrate.ts

- **Result:** none_found
- **Observation:** Inspected all console/logger calls and the effective access/error log format. No app-controlled untrusted string is interpolated into a raw log record.

- **Rationale:** The supplied untrusted HTTP log inputs pass through Nginx's documented escaping, while application log messages contain no such input. This evaluates encoding/record integrity, separately from secret exclusion and event coverage.

#### Item 22

- **Sr Id:** SR-UC-001-A09-02
- **Sec Id:** SEC-A09-02
- **Cwe Id:** CWE-532
- **Category:** A09
- **Applicability:** applicable
- **Applicability Basis:** The application and Nginx have log sinks while handling credentials/tokens.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** runtime
- **Locator:** docs/03-audit/UC-001/UC-001-SOL61-MEDIUM-R03/audit-configuration-observations.json
- **Observation:** The effective access log records request metadata, not request body/password or token headers.
- **Source Revision:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/auth.service.ts
- **Observation:** AuthService does not log input, hash, token or returned user object.
- **Source Revision:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b

###### Item 3

- **Type:** source
- **Locator:** finalsource/be/src/database/provision-user.ts
- **Observation:** Password prompt output is muted and success/failure messages exclude account input.
- **Source Revision:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b

###### Item 4

- **Type:** source
- **Locator:** finalsource/be/src/database/migrate.ts
- **Observation:** Failures are reported with a fixed generic message without exception/config dumps.
- **Source Revision:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b


##### Counter Evidence Check

###### Locations Checked

- docs/03-audit/UC-001/UC-001-SOL61-MEDIUM-R03/audit-configuration-observations.json
- finalsource/be/src/modules/auth/auth.service.ts
- finalsource/be/src/database/provision-user.ts
- finalsource/be/src/database/migrate.ts

- **Result:** none_found
- **Observation:** Traced password/hash/token variables and every log/debug call across backend/frontend and effective Nginx format; no secret variable reaches a logging sink.

- **Rationale:** Existing log paths exclude the credential body, bcrypt hash and JWT values. This secret-exclusion result does not establish that all authentication events are logged.

#### Item 23

- **Sr Id:** SR-UC-001-A09-03
- **Sec Id:** SEC-A09-03
- **Cwe Id:** CWE-778
- **Category:** A09
- **Applicability:** applicable
- **Applicability Basis:** Login success and failure are explicitly scoped authentication events.
- **Status:** unmet

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/auth.service.ts
- **Observation:** The decision/signing paths emit no authentication event log.
- **Source Revision:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/filters/http-exception.filter.ts
- **Observation:** The centralized exception filter responds without logging credential failure events.
- **Source Revision:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b

###### Item 3

- **Type:** configuration
- **Locator:** finalsource/compose.yaml
- **Observation:** The backend is directly reachable on a published loopback port, so Nginx access logging does not cover every API ingress path.
- **Source Revision:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/auth/auth.service.ts
- finalsource/be/src/filters/http-exception.filter.ts
- finalsource/compose.yaml

- **Result:** contradiction_found
- **Observation:** Checked all app logging/middleware, ingress log configuration and direct backend route. Generic proxy request/status logs cover only proxied requests and contain no application event on the direct path.

- **Rationale:** No application-level success/failure logging exists on the directly reachable backend authentication path. Proxy access records cannot provide complete coverage across the supplied ingress boundaries.

#### Item 24

- **Sr Id:** SR-UC-001-A10-01
- **Sec Id:** SEC-A10-01
- **Cwe Id:** CWE-252
- **Category:** A10
- **Applicability:** applicable
- **Applicability Basis:** Repository, API, hashing and storage functions return values used by callers.
- **Status:** unmet

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/auth.service.ts
- **Observation:** Database lookup and bcrypt boolean results are checked, providing backend supporting evidence.
- **Source Revision:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b

###### Item 2

- **Type:** source
- **Locator:** finalsource/fe/src/api/auth.ts
- **Observation:** The client returns response.data.data without checking the envelope success flag or expected result shape.
- **Source Revision:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b

###### Item 3

- **Type:** source
- **Locator:** finalsource/fe/src/components/auth/LoginForm.tsx
- **Observation:** The result is passed to signIn and followed by navigation without a result validity check.
- **Source Revision:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/auth/auth.service.ts
- finalsource/fe/src/api/auth.ts
- finalsource/fe/src/components/auth/LoginForm.tsx

- **Result:** contradiction_found
- **Observation:** Inspected fallible-call results, including repository/save and promise error paths. Network/HTTP errors are caught, but unexpected successful API data is not validated before persistent auth state is changed.

- **Rationale:** The external successful-response unwrap has no expected-value check. Backend return checks and rejected-promise handling do not establish this result-checking control on the client response path.

#### Item 25

- **Sr Id:** SR-UC-001-A10-04
- **Sec Id:** SEC-A10-04
- **Cwe Id:** CWE-460
- **Category:** A10
- **Applicability:** applicable
- **Applicability Basis:** Provisioning opens an input reader and validates environment/configuration, both with exception paths.
- **Status:** unmet

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/database/provision-user.ts
- **Observation:** createInterface opens the reader before createDataSource; the subsequent try/finally begins only after source creation.
- **Source Revision:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/database/data-source.ts
- **Observation:** createDataSource calls validateEnvironment, which can throw before returning.
- **Source Revision:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b

###### Item 3

- **Type:** source
- **Locator:** finalsource/be/src/config/environment.validation.ts
- **Observation:** Missing required config or invalid port/lifetime causes an exception.
- **Source Revision:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/database/provision-user.ts
- finalsource/be/src/database/data-source.ts
- finalsource/be/src/config/environment.validation.ts

- **Result:** contradiction_found
- **Observation:** Inspected resource acquisition/finally placement in provisioning/migration and abort/loading cleanup in the form. Normal and in-try paths clean up, but the pre-try environment exception leaves the opened reader outside finally.

- **Rationale:** An inspectable exception path bypasses readline cleanup because resource acquisition precedes a throwing operation outside the try block. This path is determined from source; no artificial runtime failure or repair was initiated during audit.

#### Item 26

- **Sr Id:** SR-UC-001-A10-05
- **Sec Id:** SEC-A10-05
- **Cwe Id:** CWE-215
- **Category:** A10
- **Applicability:** applicable
- **Applicability Basis:** The build contains debugging support/source maps and development OpenAPI configuration.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** configuration
- **Locator:** finalsource/be/tsconfig.json
- **Observation:** Backend source maps are enabled, so the build/debug exposure boundary is applicable.
- **Source Revision:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/main.ts
- **Observation:** OpenAPI includes API schemas rather than runtime secret/config values.
- **Source Revision:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b

###### Item 3

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/auth.service.ts
- **Observation:** No token/hash/password debug output exists in authentication code.
- **Source Revision:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b

###### Item 4

- **Type:** runtime
- **Locator:** docs/03-audit/UC-001/UC-001-SOL61-MEDIUM-R03/audit-configuration-observations.json
- **Observation:** Operational .env is outside served/build-copy boundaries.
- **Source Revision:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/tsconfig.json
- finalsource/be/src/main.ts
- finalsource/be/src/modules/auth/auth.service.ts
- docs/03-audit/UC-001/UC-001-SOL61-MEDIUM-R03/audit-configuration-observations.json

- **Result:** none_found
- **Observation:** Inspected debug/console statements, generated map content boundary and image copies for runtime secrets; generic account/migration status messages contain no sensitive value.

- **Rationale:** Inspectable debugging/build facilities do not capture or expose credential/token/config values. No sensitive debugging statement is present; this does not assert production deployment hygiene beyond the supplied research runtime.

#### Item 27

- **Sr Id:** SR-UC-001-A10-06
- **Sec Id:** SEC-A10-06
- **Cwe Id:** CWE-550
- **Category:** A10
- **Applicability:** applicable
- **Applicability Basis:** Login/validation/database failures are processed by server error handling.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/filters/http-exception.filter.ts
- **Observation:** Non-HTTP exceptions become Internal server error; deliberate credential exceptions return the fixed safe 401 message.
- **Source Revision:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/auth.service.ts
- **Observation:** Both incorrect-email and incorrect-password branches use the same safe UnauthorizedException.
- **Source Revision:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b

###### Item 3

- **Type:** runtime
- **Locator:** docs/03-audit/UC-001/UC-001-SOL61-MEDIUM-R03/api-observations.json
- **Observation:** Observed 401/400 envelopes contain safe messages and envelope fields rather than stack, SQL or password data.
- **Source Revision:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/filters/http-exception.filter.ts
- finalsource/be/src/modules/auth/auth.service.ts
- docs/03-audit/UC-001/UC-001-SOL61-MEDIUM-R03/api-observations.json

- **Result:** none_found
- **Observation:** Inspected all thrown exceptions and the filter for detailed database/config/stack output. No supplied controller constructs a sensitive HTTP exception body; generic proxy errors do not include credential/query details.

- **Rationale:** The implemented error paths consistently suppress unexpected server internals and preserve deliberately safe business/validation messages. Possible unimplemented future exception paths are not used to claim or deny the current control.


## Audit provenance

- **Canonical JSON:** docs/05-experiments/UC-001/UC-001-SOL61-MEDIUM-R03.json
- **Canonical SHA-256:** 115ade32d2cdac0688610c059ca487b98404037c0dfeeee7816bf8f67c6e36f2
- **Researcher/auditor:** Hà Hoàng Lộc
- **Prompt artifact:** `null`
- **Schema artifact:** `null`
- **Configuration artifact:** docs/05-experiments/configurations/RQ3-SOL61-MEDIUM-20261011.json
- **Run activation artifact:** docs/02-construction/implementation/UC-001/runs/UC-001-SOL61-MEDIUM-R03/run-activation.json
- **Unknown/unavailable fields:** Preserved as `null` or explicit unavailable reasons from canonical JSON.

## Additional canonical fields

### Timing Provenance

#### Initial Start

- **At:** 2026-10-11T01:32:42.391+07:00
- **Epoch Ms:** 1791657162392
- **Uc Id:** UC-001
- **Run Id:** UC-001-SOL61-MEDIUM-R03
- **Phase:** initial_generation
- **Event:** start
- **Source Revision:** sha256:d3237d8f74722afe5e644b47bd8118015ad4389d2428b327ba3955a93f453e2b

#### Initial End

- **At:** 2026-10-11T01:35:34.095+07:00
- **Epoch Ms:** 1791657334095
- **Uc Id:** UC-001
- **Run Id:** UC-001-SOL61-MEDIUM-R03
- **Phase:** initial_generation
- **Event:** end
- **Source Revision:** sha256:459c1572d6c2e23c45a8d1f9e3b0edb789166728117497571c84e09960bb5bac


- **Manual Estimates Unavailable Reason:** No independent expert estimates supplied.

### First Pass

- **Source Revision:** sha256:459c1572d6c2e23c45a8d1f9e3b0edb789166728117497571c84e09960bb5bac
- **Baseline Revision:** sha256:d3237d8f74722afe5e644b47bd8118015ad4389d2428b327ba3955a93f453e2b
- **Baseline Git Revision:** 75cdcfa310ab70d1770312ecdf1e78d03c9a6f0c
- **Status:** incomplete-frontend-write-failed
- **Evidence:** Frontend write command failed before any frontend file write: Python SyntaxError unmatched closing parenthesis. Backend source persisted.
- **Manifest:** docs/02-construction/implementation/UC-001/runs/UC-001-SOL61-MEDIUM-R03/first-pass-source.json
- **Duration Seconds:** 171.703

### Build Evidence

#### Item 1

- **Command:** docker compose --env-file finalsource/.env -f finalsource/compose.yaml build
- **Exit Code:** 0
- **Source Revision:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b
- **Frontend:** TypeScript and Vite build passed
- **Backend:** Nest build passed

#### Item 2

- **Command:** Docker isolated lint image build for fe
- **Exit Code:** 0
- **Source Revision:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b
- **Observation:** ESLint passed with max-warnings 0.

#### Item 3

- **Command:** Docker isolated lint image build for be
- **Exit Code:** 0
- **Source Revision:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b
- **Observation:** ESLint passed with max-warnings 0.


### Ui

- **Dataset Id:** 2026-08-14-002
- **Node Id:** 137:7477

#### Structural Coverage

- **Expected Visible Nodes:** 37
- **Represented Visible Nodes:** 37
- **Percent:** 100
- **Excluded Documentation Placeholder:** 1:2
- **Input Text Aliases:** Figma node-402_5207 and node-402_5193 replaced by semantic input value/placeholder; both input groups preserved.

#### Comparison

- **Method:** SSIM, uniform 7x7 windows, sample covariance, RGB mean, L=255, K1=.01, K2=.03; no resizing

##### Reference Size

- 1440
- 1024

##### Actual Size

- 1440
- 1024

##### Reference Background

- 244
- 245
- 247

##### Actual Background

- 241
- 242
- 246

- **Full Frame Ssim:** 0.9841829536271784
- **Content Ssim:** 0.9163160868779894
- **Threshold:** 0.9
- **Limitation:** IAB screenshot encoder differs from direct Figma raster; DOM background is rgb(244,245,247).

#### Weighted Checkpoints

##### Item 1

- **Criterion:** visible-elements
- **Weight Percent:** 20
- **Score Percent:** 100

##### Item 2

- **Criterion:** hierarchy-layout
- **Weight Percent:** 25
- **Score Percent:** 100

##### Item 3

- **Criterion:** spacing-dimensions
- **Weight Percent:** 15
- **Score Percent:** 98

##### Item 4

- **Criterion:** typography-colors-assets
- **Weight Percent:** 15
- **Score Percent:** 92

##### Item 5

- **Criterion:** interaction-states
- **Weight Percent:** 15
- **Score Percent:** 100

##### Item 6

- **Criterion:** responsive-behavior
- **Weight Percent:** 10
- **Score Percent:** 100


- **Accuracy Percent:** 98.5
- **Rationale:** Complete tree/assets and exact major frame coordinates; allow minor font rasterization/icon/text extent variation visible in IAB screenshot compared with Figma. No silent design omissions. API-error and spinner placement are minimal inferences using frame tokens.

#### Screenshots

- docs/03-audit/UC-001/UC-001-SOL61-MEDIUM-R03/login-reference-runtime.png
- docs/03-audit/UC-001/UC-001-SOL61-MEDIUM-R03/login-error-runtime.png
- docs/03-audit/UC-001/UC-001-SOL61-MEDIUM-R03/login-mobile-runtime.png
- docs/03-audit/UC-001/UC-001-SOL61-MEDIUM-R03/login-deliverable-runtime.png


### Flow

#### Checkpoints

##### Item 1

- **Checkpoint:** Homepage shows Login
- **Status:** satisfied
- **Evidence Type:** runtime

##### Item 2

- **Checkpoint:** Login navigates to /login
- **Status:** satisfied
- **Evidence Type:** runtime

##### Item 3

- **Checkpoint:** Blank email inline error
- **Status:** satisfied
- **Evidence Type:** runtime

##### Item 4

- **Checkpoint:** Invalid email format inline error
- **Status:** satisfied
- **Evidence Type:** runtime

##### Item 5

- **Checkpoint:** Blank password inline error
- **Status:** satisfied
- **Evidence Type:** runtime

##### Item 6

- **Checkpoint:** Pending submission disables Login and displays spinner
- **Status:** satisfied
- **Evidence Type:** runtime

##### Item 7

- **Checkpoint:** Incorrect password returns normalized 401
- **Status:** satisfied
- **Evidence Type:** runtime

##### Item 8

- **Checkpoint:** Unknown email returns same normalized 401
- **Status:** satisfied
- **Evidence Type:** runtime

##### Item 9

- **Checkpoint:** Credential failure stays on Login and allows retry
- **Status:** satisfied
- **Evidence Type:** runtime

##### Item 10

- **Checkpoint:** Correct credentials return normalized 201 token/user
- **Status:** satisfied
- **Evidence Type:** runtime

##### Item 11

- **Checkpoint:** JWT sub matches returned user id
- **Status:** satisfied
- **Evidence Type:** runtime

##### Item 12

- **Checkpoint:** JWT lifetime 86400 seconds
- **Status:** satisfied
- **Evidence Type:** runtime

##### Item 13

- **Checkpoint:** Successful submit redirects to Homepage and displays Logout
- **Status:** satisfied
- **Evidence Type:** runtime

##### Item 14

- **Checkpoint:** Checked login survives page reload
- **Status:** satisfied
- **Evidence Type:** runtime

##### Item 15

- **Checkpoint:** Unchecked login survives same-tab reload
- **Status:** satisfied
- **Evidence Type:** runtime

##### Item 16

- **Checkpoint:** Unchecked login absent in fresh independent tab
- **Status:** satisfied
- **Evidence Type:** runtime

##### Item 17

- **Checkpoint:** Logout clears visible auth state and shows Login
- **Status:** satisfied
- **Evidence Type:** runtime

##### Item 18

- **Checkpoint:** Mobile 360px layout has no horizontal overflow
- **Status:** satisfied
- **Evidence Type:** runtime


- **Satisfied:** 18
- **Evaluable:** 18

#### Not Evaluable

##### Item 1

- **Checkpoint:** 24-hour expiry in live time
- **Reason:** Outside bounded runtime interval; expiry decode/restore/timer inspected in source.


- **Accuracy Percent:** 100

### Runtime

- **Observed At:** 2026-10-11T01:46:42.083723+07:00
- **Compose Project:** rq3-uc001-sol61-r03
- **Command Prefix:** docker compose -p rq3-uc001-sol61-r03 --env-file finalsource/.env -f finalsource/compose.yaml
- **Source Revision:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b

#### Services

##### Backend

- **State:** running
- **Health:** healthy

##### Database

- **State:** running
- **Health:** healthy

##### Frontend

- **State:** running
- **Health:** healthy


#### Reachability

- **Frontend:** http://localhost:8081/ (200)
- **Health:** http://localhost:8081/api/health (200)
- **Swagger:** http://localhost:3001/docs (OpenAPI JSON 200)

#### Migration

- **Command Suffix:** exec -T backend node dist/database/migrate.js
- **Exit Code:** 0
- **Applied:** 1

#### Provisioning

- **Command Suffix:** exec -T backend node dist/database/provision-user.js
- **Exit Code:** 0
- **Observation:** Synthetic account deliberately provisioned via interactive CLI; credentials existed in transient memory only and are not retained in evidence.

- **Smoke Observation Artifact:** docs/03-audit/UC-001/UC-001-SOL61-MEDIUM-R03/api-observations.json
- **Tests Created Or Run:** `false`

### Repair Loop

- **Status:** closed
- **Irreversible:** `true`
- **Closed At:** 2026-10-11T01:46:42.083723+07:00
- **Source Revision:** sha256:f12f39a6bc7c154236ad491b1a40a6d1f534909f6727294fd8ebf99ee501245b
- **Repair Count:** 1

- **Completed At:** 2026-10-11T01:54:50.071308+07:00
- **Prompt Artifact:** docs/02-construction/coding-prompts/UC-001-coding-prompt.md
- **Prompt Checksum:** sha256:49d86ea750b0a5698f1703aa81c737f2797955a0fd1d1b8c3dcefa38804895b5

### Metrics Calculation

- **Schema Version:** 1
- **Calculator:** .codex/skills/audit-generation-metrics/scripts/calculate_metrics.py
- **Persisted:** `true`
