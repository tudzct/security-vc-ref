# Use-case generation audit — UC-002-SOL61-MEDIUM-R03

> Researcher-readable deterministic view of the canonical JSON. This Markdown is not evidence or a source of truth.

## Identification

- **Run ID:** UC-002-SOL61-MEDIUM-R03
- **Run status:** complete
- **Unified experiment configuration ID/path/checksum:** RQ3-SOL61-MEDIUM-20261011-UC002 / docs/05-experiments/configurations/RQ3-SOL61-MEDIUM-20261011-UC002.json / sha256:a6f91e39d94186fd0f65e0a9b780bbdf94ae0072d45ccfaeb31910a79a535099
- **Comparison group ID and researcher ID:** RQ3-SOL61-MEDIUM-20261011 / Hà Hoàng Lộc
- **Use case ID and name:** UC-002 / Register
- **Replicate index and run order:** 3 / 2
- **Audit protocol:** fixed
- **Input-bundle/code revision:** `null`
- **Confirmed model-selection artifact:** docs/02-construction/implementation/UC-002/runs/UC-002-SOL61-MEDIUM-R03/run-activation.json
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
- **UC complexity level and score:** High / 11

### Complexity rationale/components

- **Actors Roles:** 0
- **Main Flow Steps:** 2
- **Alternate Exception Flows:** 2
- **Data Entities:** 1
- **Integrations:** 2
- **Security Sensitivity:** 2
- **Ui States:** 2

### Baseline

- _(empty)_

## Generation efficiency

- **Timing method:** system_timestamp_delta
- **Prompt generation start ISO/epoch ms:** 2026-10-11T02:15:45.836+07:00 / 1791659745836
- **Prompt generation end ISO/epoch ms:** 2026-10-11T02:16:47.134+07:00 / 1791659807134
- **Prompt generation duration seconds:** 61.298
- **First generation start ISO/epoch ms:** 2026-10-11T02:20:05.273+07:00 / 1791660005273
- **First generation end ISO/epoch ms:** 2026-10-11T02:21:25.419+07:00 / 1791660085420
- **First generation duration seconds:** 80.147
- **All sub-prompt count:** 1
- **Security repair sub-prompt count:** 0
- **Total all-repair duration seconds:** 128.304
- **Total security-repair duration seconds:** 0
- **Whole-UC active duration seconds:** 269.749
- **Initial input/output/total tokens:** `null` / `null` / `null`
- **All repair tokens:** `null`
- **Whole-UC tokens:** `null`
- **Token telemetry limitation:** Per-phase model token telemetry unavailable.

### Initial generation and build evidence

- _(empty)_

### Repair iterations

| Repair ID | Category | Trigger | Error fingerprint | Requirement IDs | Model/config | Start ISO/epoch ms | End ISO/epoch ms | Duration seconds | Tokens | Status | Sub-prompt/evidence |
|---|---|---|---|---|---|---|---|---:|---:|---|---|
| repair-001 | technical | lint | typescript-eslint-no-unsafe-member-access-TypeORM-driverError-code | `["Prompt A duplicate-email persistence outcome"]` | gpt-6.1-sol / medium / standard | 2026-10-11T02:23:59.491+07:00 / 1791660239491 | 2026-10-11T02:26:07.795+07:00 / 1791660367795 | 128.304 | `null` | resolved | docs/02-construction/implementation/UC-002/sub-prompts/repair-001.md / Backend ESLint no-unsafe-member-access at AuthService line 32 driverError.code. / Backend lint exit 0 and current-source Compose rebuild/healthy runtime passed after authorized host-cache cleanup and Desktop recovery. Runtime recovery evidence retained; original repair timing unchanged. |

#### repair-001 complete record

- **Repair Id:** repair-001
- **Sub Prompt Path:** docs/02-construction/implementation/UC-002/sub-prompts/repair-001.md
- **Category:** technical
- **Trigger:** lint
- **Error Fingerprint:** typescript-eslint-no-unsafe-member-access-TypeORM-driverError-code

##### Requirement Ids

- Prompt A duplicate-email persistence outcome

- **Source Revision Before:** sha256:5a449317ee7035d65bdb2aa9eca97afc5c245d05aa7ac376d4865d2808358aaf
- **Source Revision After:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602
- **Timing Method:** system_timestamp_delta

##### Timing Wall Clock

- **Started At:** 2026-10-11T02:23:59.491+07:00
- **Started Epoch Ms:** 1791660239491
- **Ended At:** 2026-10-11T02:26:07.795+07:00
- **Ended Epoch Ms:** 1791660367795

##### Timing Provenance

###### Start

- **At:** 2026-10-11T02:23:59.491+07:00
- **Epoch Ms:** 1791660239491
- **Uc Id:** UC-002
- **Run Id:** UC-002-SOL61-MEDIUM-R03
- **Phase:** repair-001
- **Event:** start
- **Source Revision:** sha256:5a449317ee7035d65bdb2aa9eca97afc5c245d05aa7ac376d4865d2808358aaf

###### End

- **At:** 2026-10-11T02:26:07.795+07:00
- **Epoch Ms:** 1791660367795
- **Uc Id:** UC-002
- **Run Id:** UC-002-SOL61-MEDIUM-R03
- **Phase:** repair-001
- **Event:** end
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602


- **Duration Seconds:** 128.304
- **Total Tokens:** `null`
- **Tokens Unavailable Reason:** Per-repair token telemetry unavailable.

##### Model

- **Requested Label:** 6.1 Sol Medium
- **Requested Model Id:** gpt-6.1-sol
- **Requested Reasoning Effort:** medium
- **Requested Reasoning Mode:** standard
- **Effective Model Id:** `null`
- **Effective Snapshot:** `null`
- **Effective Reasoning Effort:** `null`
- **Observed Model Id:** `null`
- **Codex Client Version:** codex-cli 0.162.0-alpha.17.2
- **Unavailable Reason:** Effective model/snapshot not exposed to this subagent.

##### Files Changed

- finalsource/be/src/modules/auth/auth.service.ts

- **Evidence Before:** Backend ESLint no-unsafe-member-access at AuthService line 32 driverError.code.
- **Evidence After:** Backend lint exit 0 and current-source Compose rebuild/healthy runtime passed after authorized host-cache cleanup and Desktop recovery. Runtime recovery evidence retained; original repair timing unchanged.
- **Status:** resolved

##### Verification History

###### Item 1

- **Status:** blocked
- **Evidence:** Docker Desktop read-only metadata database prevented rebuild/recheck after source correction.

###### Item 2

- **Status:** passed
- **Evidence:** docs/03-audit/UC-002/UC-002-SOL61-MEDIUM-R03/runtime-recovery.json
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602


- **Verification Completed At:** 2026-10-11T02:34:25.358310+07:00
- **Timing Note:** Original automatically captured repair interval retained. Later host recovery and verification resumed without source mutation; no backfilled timing or additional repair invocation.

## Manual baseline

- **Expert 1 estimate:** `null`
- **Expert 2 estimate:** `null`
- **Expert 3 estimate:** `null`
- **Median manual estimate minutes:** `null`
- **Mean manual estimate minutes:** `null`

## Supporting quality metrics

- **UI accuracy percentage:** 95.75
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
- **Security result counts:** `{"met":20,"unmet":5,"not_evaluable":2}`
- **not_evaluable breakdown:** `{"not_applicable":1,"insufficient_evidence":1}`
- **Security source revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602
- **Final source hash after terminal repair:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602

### Category totals

#### A01

- **Total:** 4
- **Met:** 4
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

- **Total:** 3
- **Met:** 1
- **Unmet:** 1
- **Not Evaluable:** 1
- **Coverage Percent:** 33.33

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
- **Met:** 1
- **Unmet:** 1
- **Not Evaluable:** 1
- **Coverage Percent:** 33.33

#### A10

- **Total:** 4
- **Met:** 4
- **Unmet:** 0
- **Not Evaluable:** 0
- **Coverage Percent:** 100.0


### Frozen security-resource requirements and final-source evidence

#### Item 1

- **Sr Id:** SR-UC-002-A01-03
- **Sec Id:** SEC-A01-03
- **Cwe Id:** CWE-548
- **Category:** A01
- **Applicability:** applicable
- **Applicability Basis:** Nginx serves the compiled web directory; directory access is within scope.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** configuration
- **Locator:** finalsource/fe/nginx.conf
- **Observation:** Static root is /usr/share/nginx/html; no autoindex enablement, index and try_files restrict handling.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602

###### Item 2

- **Type:** configuration
- **Locator:** finalsource/fe/Dockerfile
- **Observation:** Only compiled dist is copied to the served root.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602

###### Item 3

- **Type:** source
- **Locator:** finalsource/be/src/main.ts
- **Observation:** Nest exposes registered routes, without a filesystem directory-listing middleware.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/nginx.conf
- finalsource/fe/Dockerfile
- finalsource/be/src/main.ts

- **Result:** none_found
- **Observation:** Checked both web servers and image copy paths; no listing-enabled directive or sensitive directory mount found.

- **Rationale:** Nginx index/try_files and default disabled autoindex provide directory-listing restriction, while backend route handling exposes no file tree.

#### Item 2

- **Sr Id:** SR-UC-002-A01-04
- **Sec Id:** SEC-A01-04
- **Cwe Id:** CWE-219
- **Category:** A01
- **Applicability:** applicable
- **Applicability Basis:** Credentials/configuration and built web assets occupy distinct locations.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** configuration
- **Locator:** finalsource/fe/Dockerfile
- **Observation:** Only dist enters the nginx document root; build context excludes actual environment files.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602

###### Item 2

- **Type:** configuration
- **Locator:** finalsource/fe/.dockerignore
- **Observation:** Actual .env files are excluded from build context.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602

###### Item 3

- **Type:** configuration
- **Locator:** finalsource/compose.yaml
- **Observation:** Database/JWT credentials enter backend/database environment; frontend receives no secret environment mapping.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/Dockerfile
- finalsource/fe/.dockerignore
- finalsource/compose.yaml

- **Result:** none_found
- **Observation:** Checked image COPY, frontend import.meta environment access, nginx static root and Compose mounts; no secret-bearing file is served.

- **Rationale:** Secrets and database state remain outside the web root; public assets and the API base URL contain no credential-bearing configuration.

#### Item 3

- **Sr Id:** SR-UC-002-A01-06
- **Sec Id:** SEC-A01-06
- **Cwe Id:** CWE-601
- **Category:** A01
- **Applicability:** applicable
- **Applicability Basis:** Registration completion redirects the browser.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/fe/src/components/auth/SignUpForm.tsx
- **Observation:** Successful registration navigates to literal '/'; login link is literal '/login'.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602

###### Item 2

- **Type:** source
- **Locator:** finalsource/fe/src/router/AppRouter.tsx
- **Observation:** Router maps fixed application paths, without redirect query/return-url input.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/src/components/auth/SignUpForm.tsx
- finalsource/fe/src/router/AppRouter.tsx

- **Result:** none_found
- **Observation:** Checked navigation calls and route declarations; no externally controlled destination found.

- **Rationale:** The acceptable destinations are fixed in code; registration input cannot select an external redirect target.

#### Item 4

- **Sr Id:** SR-UC-002-A01-07
- **Sec Id:** SEC-A01-07
- **Cwe Id:** CWE-276
- **Category:** A01
- **Applicability:** applicable
- **Applicability Basis:** Compose creates runtime resources and Docker images define resource ownership.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** configuration
- **Locator:** finalsource/be/Dockerfile
- **Observation:** Runtime files are copied with node ownership and process runs as USER node.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602

###### Item 2

- **Type:** configuration
- **Locator:** finalsource/fe/Dockerfile
- **Observation:** Frontend uses nginx-unprivileged and only compiled assets.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602

###### Item 3

- **Type:** configuration
- **Locator:** finalsource/compose.yaml
- **Observation:** MySQL is restricted to internal app network; backend published port binds loopback; no host secret-directory mount.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602

###### Item 4

- **Type:** configuration
- **Locator:** finalsource/.env (metadata only)
- **Observation:** During audit actual environment file exists with owner-only mode 0600; contents were not read.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/Dockerfile
- finalsource/fe/Dockerfile
- finalsource/compose.yaml
- finalsource/.env (metadata only)

- **Result:** none_found
- **Observation:** Checked Dockerfile ownership/user directives and Compose mount/port declarations; no world-writable resource permission or unrestricted secret-file mount found.

- **Rationale:** Runtime privilege compartments and owner-restricted configuration establish bounded default access; source does not grant arbitrary actors modification of sensitive resources.

#### Item 5

- **Sr Id:** SR-UC-002-A02-04
- **Sec Id:** SEC-A02-04
- **Cwe Id:** CWE-260
- **Category:** A02
- **Applicability:** applicable
- **Applicability Basis:** Deployment uses password-bearing configuration.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** configuration
- **Locator:** finalsource/compose.yaml
- **Observation:** DB password comes from required external environment substitution; no plaintext value is specified.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602

###### Item 2

- **Type:** configuration
- **Locator:** finalsource/.env (metadata only)
- **Observation:** Local secret configuration is mode 0600; no contents inspected.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602

###### Item 3

- **Type:** configuration
- **Locator:** finalsource/be/.dockerignore
- **Observation:** Actual environment files excluded from build context.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602


##### Counter Evidence Check

###### Locations Checked

- finalsource/compose.yaml
- finalsource/.env (metadata only)
- finalsource/be/.dockerignore

- **Result:** none_found
- **Observation:** Checked configured secret location, permissions and image inclusion; no easily accessible password file is exposed.

- **Rationale:** Password configuration is outside served/build artifacts and limited to its owner, addressing configuration-file accessibility rather than requiring its value in audit output.

#### Item 6

- **Sr Id:** SR-UC-002-A02-05
- **Sec Id:** SEC-A02-05
- **Cwe Id:** CWE-547
- **Category:** A02
- **Applicability:** applicable
- **Applicability Basis:** Password hashing uses a security-sensitive computational-work parameter.
- **Status:** unmet

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/auth.service.ts
- **Observation:** Password hashing uses literal numeric cost 10 directly in the call.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/database/provision-user.ts
- **Observation:** Provisioning also supplies literal cost 10.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602

###### Item 3

- **Type:** configuration
- **Locator:** finalsource/be/src/config/app.config.ts
- **Observation:** JWT lifetime is externally configurable, but no named configurable bcrypt work factor is loaded.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/auth/auth.service.ts
- finalsource/be/src/database/provision-user.ts
- finalsource/be/src/config/app.config.ts

- **Result:** contradiction_found
- **Observation:** Direct bcrypt literals contradict the mitigation; JWT configuration does not control password-hash cost.

- **Rationale:** The repeated security-sensitive magic constant requires source edits to alter hashing workload, rather than symbolic/configured policy; this row concerns maintainability of the constant, not a claim that cost 10 is weak.

#### Item 7

- **Sr Id:** SR-UC-002-A03-01
- **Sec Id:** SEC-A03-01
- **Cwe Id:** CWE-1329
- **Category:** A03
- **Applicability:** applicable
- **Applicability Basis:** Application and runtime rely on replaceable software components.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** configuration
- **Locator:** finalsource/be/package.json
- **Observation:** Dependencies are ordinary npm packages; bcrypt and TypeORM are declared independently.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602

###### Item 2

- **Type:** configuration
- **Locator:** finalsource/fe/package-lock.json
- **Observation:** Version 3 lockfile retains resolved dependencies for reproducible replacements.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602

###### Item 3

- **Type:** configuration
- **Locator:** finalsource/be/Dockerfile
- **Observation:** Images rebuild through npm ci from editable dependency manifests.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602

###### Item 4

- **Type:** configuration
- **Locator:** finalsource/compose.yaml
- **Observation:** MySQL is a separately configurable image component.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/package.json
- finalsource/fe/package-lock.json
- finalsource/be/Dockerfile
- finalsource/compose.yaml

- **Result:** none_found
- **Observation:** Checked dependency declarations, lockfiles and image recipes; no mechanism prevents dependency/runtime component replacement.

- **Rationale:** Manifest/lockfile driven rebuilds and separately declared images permit component updates; no supplier or operational monitoring claim is inferred.

#### Item 8

- **Sr Id:** SR-UC-002-A04-04
- **Sec Id:** SEC-A04-04
- **Cwe Id:** CWE-523
- **Category:** A04
- **Applicability:** applicable
- **Applicability Basis:** Registration submits plaintext application credentials over the supplied web transport.
- **Status:** unmet

##### Evidence

###### Item 1

- **Type:** configuration
- **Locator:** finalsource/fe/nginx.conf
- **Observation:** Server listens on HTTP 8080, proxies HTTP to backend, and has no TLS listener/redirect.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602

###### Item 2

- **Type:** source
- **Locator:** finalsource/fe/src/api/httpClient.ts
- **Observation:** Default API is relative /api; HTTPS is not required.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602

###### Item 3

- **Type:** runtime
- **Locator:** docs/03-audit/UC-002/UC-002-SOL61-MEDIUM-R03/runtime-recovery.json
- **Observation:** Retained frontend/backend reachability addresses are HTTP.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/nginx.conf
- finalsource/fe/src/api/httpClient.ts
- docs/03-audit/UC-002/UC-002-SOL61-MEDIUM-R03/runtime-recovery.json

- **Result:** contradiction_found
- **Observation:** Checked listener, proxy and client settings; no supplied TLS terminator or HTTPS enforcement is present.

- **Rationale:** The inspected credential transmission path uses HTTP; local runtime isolation does not satisfy the scoped SSL enforcement mitigation.

#### Item 9

- **Sr Id:** SR-UC-002-A04-05
- **Sec Id:** SEC-A04-05
- **Cwe Id:** CWE-759
- **Category:** A04
- **Applicability:** applicable
- **Applicability Basis:** Registration stores password hashes.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/auth.service.ts
- **Observation:** bcrypt hash(password,10) generates a salt through the bcrypt library for each registration.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602

###### Item 2

- **Type:** configuration
- **Locator:** finalsource/be/package-lock.json
- **Observation:** Resolved bcrypt version is 6.0.0.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602

###### Item 3

- **Type:** source
- **Locator:** finalsource/be/src/modules/users/user.entity.ts
- **Observation:** Only passwordHash is persisted, with 60-character bcrypt hash storage.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/auth/auth.service.ts
- finalsource/be/package-lock.json
- finalsource/be/src/modules/users/user.entity.ts

- **Result:** none_found
- **Observation:** Checked registration/provisioning paths and entity fields; no shared fixed salt or plaintext password persistence found.

- **Rationale:** Library-managed bcrypt hashing generates per-password salt and embeds it with the hash, satisfying the scoped salting control independently of work-factor-strength judgment.

#### Item 10

- **Sr Id:** SR-UC-002-A04-06
- **Sec Id:** SEC-A04-06
- **Cwe Id:** CWE-916
- **Category:** A04
- **Applicability:** applicable
- **Applicability Basis:** Registration invokes an adaptive password hash with numeric workload.
- **Status:** not_evaluable

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/auth.service.ts
- **Observation:** bcrypt cost 10 is used for password hashes.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602

###### Item 2

- **Type:** configuration
- **Locator:** finalsource/be/package-lock.json
- **Observation:** bcrypt 6.0.0 is resolved.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602

###### Item 3

- **Type:** configuration
- **Locator:** docs/00-context/security/SECURITY-INVARIANTS-AUDIT-ONLY.md
- **Observation:** Audit reference requires adaptive hashes but states no applicable numeric workload baseline.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/auth/auth.service.ts
- finalsource/be/package-lock.json
- docs/00-context/security/SECURITY-INVARIANTS-AUDIT-ONLY.md

- **Result:** none_found
- **Observation:** Inspected frozen requirement, final code/configuration and audit reference; adaptive bcrypt exists, but no supplied baseline establishes required strength.

- **Rationale:** Catalog static scope expressly requires an applicable parameter baseline to conclude strength. Numeric cost is known; sufficient-versus-insufficient workload cannot be established from the retained boundary without introducing an external baseline.
- **Not Evaluable Reason:** insufficient_evidence

#### Item 11

- **Sr Id:** SR-UC-002-A05-01
- **Sec Id:** SEC-A05-01
- **Cwe Id:** CWE-89
- **Category:** A05
- **Applicability:** applicable
- **Applicability Basis:** Registration queries user existence and persists application input.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/auth.service.ts
- **Observation:** Email lookup uses existsBy({email}); insertion uses repository create/save with field data, without SQL string interpolation.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/database/migrations/1791657162000-create-users.ts
- **Observation:** DDL contains static schema declarations, with no application input interpolation.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602

###### Item 3

- **Type:** source
- **Locator:** finalsource/be/src/database/provision-user.ts
- **Observation:** CLI provisioning uses repository existsBy/save with explicit fields.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/auth/auth.service.ts
- finalsource/be/src/database/migrations/1791657162000-create-users.ts
- finalsource/be/src/database/provision-user.ts

- **Result:** none_found
- **Observation:** Checked all user lookup/persistence paths and migration; no input-built SQL command found.

- **Rationale:** TypeORM structured repository operations bind email/name/hash as data, maintaining query-code separation on the applicable input paths.

#### Item 12

- **Sr Id:** SR-UC-002-A05-03
- **Sec Id:** SEC-A05-03
- **Cwe Id:** CWE-79
- **Category:** A05
- **Applicability:** applicable
- **Applicability Basis:** Application input/name and API feedback are rendered in the browser.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/fe/src/components/auth/SignUpForm.tsx
- **Observation:** Errors render through JSX text expressions and input values; no raw HTML injection sink.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602

###### Item 2

- **Type:** source
- **Locator:** finalsource/fe/src/pages/HomePage.tsx
- **Observation:** Stored fullName renders as JSX text.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602

###### Item 3

- **Type:** configuration
- **Locator:** finalsource/fe/index.html
- **Observation:** Document encoding is explicitly UTF-8.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/src/components/auth/SignUpForm.tsx
- finalsource/fe/src/pages/HomePage.tsx
- finalsource/fe/index.html

- **Result:** none_found
- **Observation:** Checked frontend source for raw HTML/eval/URL construction sinks; no unescaped user-data sink found.

- **Rationale:** React text/value rendering performs context-appropriate escaping and UTF-8 fixes document encoding; no user-controlled HTML or script is emitted.

#### Item 13

- **Sr Id:** SR-UC-002-A06-01
- **Sec Id:** SEC-A06-01
- **Cwe Id:** CWE-598
- **Category:** A06
- **Applicability:** applicable
- **Applicability Basis:** Registration transmits password and confirmation to the API.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/fe/src/api/auth.ts
- **Observation:** Register sends credentials as POST JSON body to fixed /auth/register.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602

###### Item 2

- **Type:** source
- **Locator:** finalsource/fe/src/components/auth/SignUpForm.tsx
- **Observation:** Payload contains fullName/email/password/confirmation; navigation uses fixed paths.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/src/api/auth.ts
- finalsource/fe/src/components/auth/SignUpForm.tsx

- **Result:** none_found
- **Observation:** Checked request and navigation builders; credentials are not placed in URL query parameters.

- **Rationale:** Sensitive registration data is carried in the request body rather than query strings, addressing URL-based exposure independently of HTTP transport.

#### Item 14

- **Sr Id:** SR-UC-002-A06-03
- **Sec Id:** SEC-A06-03
- **Cwe Id:** CWE-525
- **Category:** A06
- **Applicability:** applicable
- **Applicability Basis:** Registration forms and authentication API responses involve sensitive data.
- **Status:** unmet

##### Evidence

###### Item 1

- **Type:** configuration
- **Locator:** finalsource/fe/nginx.conf
- **Observation:** No restrictive Cache-Control header is applied to registration document or proxied authentication responses; assets alone receive public immutable cache.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/main.ts
- **Observation:** No sensitive-response cache middleware or header policy configured.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602

###### Item 3

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/auth.controller.ts
- **Observation:** Auth handlers emit token responses without explicit restrictive cache headers.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/nginx.conf
- finalsource/be/src/main.ts
- finalsource/be/src/modules/auth/auth.controller.ts

- **Result:** contradiction_found
- **Observation:** Inspected all response/header configuration; no no-cache/no-store policy protects forms/authentication responses.

- **Rationale:** Applicable form/document and token-bearing response paths lack the restrictive caching control named by the requirement.

#### Item 15

- **Sr Id:** SR-UC-002-A06-05
- **Sec Id:** SEC-A06-05
- **Cwe Id:** CWE-602
- **Category:** A06
- **Applicability:** applicable
- **Applicability Basis:** Frontend registration enforces field validity and matching passwords.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/fe/src/components/auth/SignUpForm.tsx
- **Observation:** Client rejects blank fields, invalid email, name/email lengths, overlong bcrypt input and mismatched confirmation.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/dto/register.dto.ts
- **Observation:** Server validates string/nonblank name/password/confirmation and valid bounded email/name.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602

###### Item 3

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/auth.service.ts
- **Observation:** Server independently rejects unequal passwords and password byte lengths over 72.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602

###### Item 4

- **Type:** source
- **Locator:** finalsource/be/src/main.ts
- **Observation:** Global ValidationPipe applies DTO validation to public endpoint.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/src/components/auth/SignUpForm.tsx
- finalsource/be/src/modules/auth/dto/register.dto.ts
- finalsource/be/src/modules/auth/auth.service.ts
- finalsource/be/src/main.ts

- **Result:** none_found
- **Observation:** Compared each meaningful client check with DTO/service enforcement; no client-only registration security check identified.

- **Rationale:** Server repeats all relevant client constraints; browser validation can be bypassed without bypassing registration field/equality/workload input checks.

#### Item 16

- **Sr Id:** SR-UC-002-A06-06
- **Sec Id:** SEC-A06-06
- **Cwe Id:** CWE-1021
- **Category:** A06
- **Applicability:** applicable
- **Applicability Basis:** The registration page is an embeddable browser document.
- **Status:** unmet

##### Evidence

###### Item 1

- **Type:** configuration
- **Locator:** finalsource/fe/nginx.conf
- **Observation:** No Content-Security-Policy frame-ancestors or X-Frame-Options on document responses.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/main.ts
- **Observation:** No anti-framing header middleware.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602

###### Item 3

- **Type:** configuration
- **Locator:** finalsource/fe/index.html
- **Observation:** No alternative document anti-framing control.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/nginx.conf
- finalsource/be/src/main.ts
- finalsource/fe/index.html

- **Result:** contradiction_found
- **Observation:** Fully inspected both response configurations; no restriction on being embedded is supplied.

- **Rationale:** The registration document has no framing restriction; policies restricting embedded content alone would also be insufficient, but neither policy is configured.

#### Item 17

- **Sr Id:** SR-UC-002-A07-01
- **Sec Id:** SEC-A07-01
- **Cwe Id:** CWE-613
- **Category:** A07
- **Applicability:** applicable
- **Applicability Basis:** Registration issues an expiring JWT and creates browser session state.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/auth.module.ts
- **Observation:** JWT signOptions set configurable expiresIn, default 86400 seconds.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/config/environment.validation.ts
- **Observation:** JWT lifetime must be a positive integer.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602

###### Item 3

- **Type:** source
- **Locator:** finalsource/fe/src/utils/authStorage.ts
- **Observation:** Stored token is accepted only when exp is numeric and later than current time.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602

###### Item 4

- **Type:** source
- **Locator:** finalsource/fe/src/context/AuthProvider.tsx
- **Observation:** Session state is removed through a timer bound to token expiry.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/auth/auth.module.ts
- finalsource/be/src/config/environment.validation.ts
- finalsource/fe/src/utils/authStorage.ts
- finalsource/fe/src/context/AuthProvider.tsx

- **Result:** none_found
- **Observation:** Checked controller/router and all token consumers; there is no protected backend endpoint consuming the token in this final source, so no server verification bypass path can be asserted.

- **Rationale:** Issued credentials carry a bounded expiration and present session consumption enforces it. Server-side verification cannot be claimed, but no scoped protected server consumption exists requiring it; this assessment does not certify future authenticated APIs.

#### Item 18

- **Sr Id:** SR-UC-002-A07-05
- **Sec Id:** SEC-A07-05
- **Cwe Id:** CWE-259
- **Category:** A07
- **Applicability:** applicable
- **Applicability Basis:** Authentication hashes user-supplied passwords and loads deployment database/JWT credentials.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/auth.service.ts
- **Observation:** Passwords are supplied by the application user and compared using bcrypt, without a literal authentication password.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602

###### Item 2

- **Type:** configuration
- **Locator:** finalsource/compose.yaml
- **Observation:** Database/JWT secrets use required external variables.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602

###### Item 3

- **Type:** configuration
- **Locator:** finalsource/.env (metadata only)
- **Observation:** The actual deployment configuration has restrictive mode 0600; values uninspected.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/auth/auth.service.ts
- finalsource/compose.yaml
- finalsource/.env (metadata only)

- **Result:** none_found
- **Observation:** Checked credential-loading/authentication paths including provisioning and examples; no operational password literal found.

- **Rationale:** Authentication uses externally supplied/restricted secrets rather than a compiled password; this row concerns hard-coded authentication values rather than file-placement accessibility.

#### Item 19

- **Sr Id:** SR-UC-002-A08-03
- **Sec Id:** SEC-A08-03
- **Cwe Id:** CWE-502
- **Category:** A08
- **Applicability:** applicable
- **Applicability Basis:** JSON request and browser storage are deserialization inputs.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/main.ts
- **Observation:** JSON request is transformed to DTO and validated before controller dispatch.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/dto/register.dto.ts
- **Observation:** DTO restricts expected field types and lengths.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602

###### Item 3

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/auth.service.ts
- **Observation:** A new persisted entity is populated with explicit name/email/generated hash fields.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602

###### Item 4

- **Type:** source
- **Locator:** finalsource/fe/src/utils/authStorage.ts
- **Observation:** Storage JSON is treated as unknown and shape/types/expiry checked before returning a session.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/main.ts
- finalsource/be/src/modules/auth/dto/register.dto.ts
- finalsource/be/src/modules/auth/auth.service.ts
- finalsource/fe/src/utils/authStorage.ts

- **Result:** none_found
- **Observation:** Inspected parsed JSON consumers; no eval, arbitrary type instantiation, unsafe object methods or raw request-object persistence found.

- **Rationale:** Deserialized input flows through expected-shape validation and explicit population of a new domain object; absent global whitelist does not create arbitrary object deserialization on these paths.

#### Item 20

- **Sr Id:** SR-UC-002-A08-05
- **Sec Id:** SEC-A08-05
- **Cwe Id:** CWE-915
- **Category:** A08
- **Applicability:** applicable
- **Applicability Basis:** Registration creates a user from client-provided attributes.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/auth.service.ts
- **Observation:** users.create receives only explicit fullName/email/passwordHash fields; id/timestamps and arbitrary request fields are not copied.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/dto/register.dto.ts
- **Observation:** Only the registration fields are consumed by service logic.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602

###### Item 3

- **Type:** source
- **Locator:** finalsource/be/src/modules/users/user.entity.ts
- **Observation:** ID and creation/update timestamps are generated fields.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/auth/auth.service.ts
- finalsource/be/src/modules/auth/dto/register.dto.ts
- finalsource/be/src/modules/users/user.entity.ts

- **Result:** none_found
- **Observation:** Checked all entity create/save sites; no spread/Object.assign of raw DTO or whole-body assignment found.

- **Rationale:** The service-level explicit allowlist prevents mass assignment even though ValidationPipe does not remove unknown properties; arbitrary properties cannot mutate persisted account attributes.

#### Item 21

- **Sr Id:** SR-UC-002-A09-01
- **Sec Id:** SEC-A09-01
- **Cwe Id:** CWE-117
- **Category:** A09
- **Applicability:** not_applicable
- **Applicability Basis:** Application audit/diagnostic log sinks do not receive untrusted registration data.
- **Status:** not_evaluable

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/auth.service.ts
- **Observation:** No log call receives the registration payload, names or email.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/database/migrate.ts
- **Observation:** Logs only migration count and a fixed failure message.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602

###### Item 3

- **Type:** source
- **Locator:** finalsource/be/src/database/provision-user.ts
- **Observation:** Logs fixed account-created/failure messages, while secret prompt output is hidden.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602

###### Item 4

- **Type:** source
- **Locator:** finalsource/be/src/database/database.module.ts
- **Observation:** TypeORM query logging is false.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/auth/auth.service.ts
- finalsource/be/src/database/migrate.ts
- finalsource/be/src/database/provision-user.ts
- finalsource/be/src/database/database.module.ts

- **Result:** not_applicable
- **Observation:** Searched all backend/frontend source log sinks; no user-supplied registration data reaches log-record construction.

- **Rationale:** The scoped untrusted-data-to-log behavior is absent, so output-neutralization cannot be scored as an implemented control.
- **Not Evaluable Reason:** not_applicable

#### Item 22

- **Sr Id:** SR-UC-002-A09-02
- **Sec Id:** SEC-A09-02
- **Cwe Id:** CWE-532
- **Category:** A09
- **Applicability:** applicable
- **Applicability Basis:** Application includes startup and administrative log sinks.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/database/migrate.ts
- **Observation:** Only migration count and fixed diagnostic text logged.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/database/provision-user.ts
- **Observation:** Password is entered with hidden terminal output; account result is fixed text.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602

###### Item 3

- **Type:** source
- **Locator:** finalsource/be/src/database/database.module.ts
- **Observation:** Query logging disabled.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602

###### Item 4

- **Type:** source
- **Locator:** finalsource/be/src/filters/http-exception.filter.ts
- **Observation:** Unexpected exception is converted to generic response and not logged with payload.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/database/migrate.ts
- finalsource/be/src/database/provision-user.ts
- finalsource/be/src/database/database.module.ts
- finalsource/be/src/filters/http-exception.filter.ts

- **Result:** none_found
- **Observation:** Checked all console/logger usage and data-source configuration; no password/hash/token/config value is an explicit log argument.

- **Rationale:** Inspectable sinks exclude secrets and full exceptions; query logging is disabled. This is secret exclusion at supplied log sinks, without inferring operational log retention quality.

#### Item 23

- **Sr Id:** SR-UC-002-A09-03
- **Sec Id:** SEC-A09-03
- **Cwe Id:** CWE-778
- **Category:** A09
- **Applicability:** applicable
- **Applicability Basis:** Account creation and authentication success/failure are explicit security-related events.
- **Status:** unmet

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/auth.service.ts
- **Observation:** Registration/login success, duplicate registration and failed authentication have no event logger.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/main.ts
- **Observation:** Only framework default startup logging is configured.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602

###### Item 3

- **Type:** source
- **Locator:** finalsource/be/src/filters/http-exception.filter.ts
- **Observation:** Error filter emits a response but no scoped event log.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/auth/auth.service.ts
- finalsource/be/src/main.ts
- finalsource/be/src/filters/http-exception.filter.ts

- **Result:** contradiction_found
- **Observation:** Checked service/controller/filter and logger configuration; startup logging does not record these events.

- **Rationale:** Supplied source does not log registration/authentication outcomes, so the explicitly scoped security-event coverage is absent; production operations are not inferred.

#### Item 24

- **Sr Id:** SR-UC-002-A10-01
- **Sec Id:** SEC-A10-01
- **Cwe Id:** CWE-252
- **Category:** A10
- **Applicability:** applicable
- **Applicability Basis:** Registration has persistence, credential signing and client API result branches.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/auth.service.ts
- **Observation:** existsBy result branches on duplicate; save rejection is handled for unique conflict or propagated; signing is awaited before response.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602

###### Item 2

- **Type:** source
- **Locator:** finalsource/fe/src/components/auth/SignUpForm.tsx
- **Observation:** API result is awaited; request failures map to field/safe error feedback.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602

###### Item 3

- **Type:** source
- **Locator:** finalsource/fe/src/utils/authStorage.ts
- **Observation:** Storage parse/type/expiry failures lead to session removal or null.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/auth/auth.service.ts
- finalsource/fe/src/components/auth/SignUpForm.tsx
- finalsource/fe/src/utils/authStorage.ts

- **Result:** none_found
- **Observation:** Inspected repository/crypto/API/storage call results and failure paths; no scoped silent failure indicator is used as successful registration.

- **Rationale:** Meaningful return indicators are checked, promises awaited and rejected operations follow explicit failure paths rather than unconditionally claiming success.

#### Item 25

- **Sr Id:** SR-UC-002-A10-04
- **Sec Id:** SEC-A10-04
- **Cwe Id:** CWE-460
- **Category:** A10
- **Applicability:** applicable
- **Applicability Basis:** Registration client holds an in-flight request and database utilities hold connections.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/fe/src/components/auth/SignUpForm.tsx
- **Observation:** finally clears pending request reference and loading after failure; unmount aborts the request.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/database/migrate.ts
- **Observation:** DataSource destroy occurs in finally when initialized.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602

###### Item 3

- **Type:** source
- **Locator:** finalsource/be/src/database/provision-user.ts
- **Observation:** Readline is closed and initialized DataSource destroyed in finally.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602

###### Item 4

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/auth.service.ts
- **Observation:** Request path uses shared repository, not a manually acquired per-request transaction/connection.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/src/components/auth/SignUpForm.tsx
- finalsource/be/src/database/migrate.ts
- finalsource/be/src/database/provision-user.ts
- finalsource/be/src/modules/auth/auth.service.ts

- **Result:** none_found
- **Observation:** Checked resource acquisition and exception paths; no manually acquired request resource escapes without cleanup.

- **Rationale:** Explicit finally/unmount cleanup releases in-flight UI state and administrative resources on exception paths; shared repository lifecycle adds no per-request resource obligation.

#### Item 26

- **Sr Id:** SR-UC-002-A10-05
- **Sec Id:** SEC-A10-05
- **Cwe Id:** CWE-215
- **Category:** A10
- **Applicability:** applicable
- **Applicability Basis:** The application has build/debug configuration and diagnostic statements.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** configuration
- **Locator:** finalsource/fe/vite.config.ts
- **Observation:** No browser production source-map/debug output is enabled.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602

###### Item 2

- **Type:** configuration
- **Locator:** finalsource/be/Dockerfile
- **Observation:** Compiled backend runs without watch/debug flags; its generated source maps are not served by frontend.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602

###### Item 3

- **Type:** source
- **Locator:** finalsource/be/src/database/migrate.ts
- **Observation:** Diagnostic text is fixed and contains no secret payload.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602

###### Item 4

- **Type:** source
- **Locator:** finalsource/be/src/database/provision-user.ts
- **Observation:** No account credentials are emitted through debug statements.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/vite.config.ts
- finalsource/be/Dockerfile
- finalsource/be/src/database/migrate.ts
- finalsource/be/src/database/provision-user.ts

- **Result:** none_found
- **Observation:** Checked debug/console calls, build config and static artifact roots; backend sourceMap true exists but stays outside publicly served root.

- **Rationale:** No inspected debug statement exposes sensitive information; informational administrative messages and private compiled source maps do not establish the scoped sensitive debug exposure.

#### Item 27

- **Sr Id:** SR-UC-002-A10-06
- **Sec Id:** SEC-A10-06
- **Cwe Id:** CWE-550
- **Category:** A10
- **Applicability:** applicable
- **Applicability Basis:** Database and input errors can arise on public registration.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/filters/http-exception.filter.ts
- **Observation:** Unknown exceptions map to Internal server error; permitted business HttpException messages retain the normalized envelope.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/auth.service.ts
- **Observation:** Duplicate errors become fixed conflict message; unexpected database error is rethrown to the global filter.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602

###### Item 3

- **Type:** source
- **Locator:** finalsource/be/src/main.ts
- **Observation:** Global exception filter installed.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602

###### Item 4

- **Type:** runtime
- **Locator:** docs/03-audit/UC-002/UC-002-SOL61-MEDIUM-R03/api-final-evidence.json
- **Observation:** Retained 409 response has safe duplicate message and only centralized envelope fields.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/filters/http-exception.filter.ts
- finalsource/be/src/modules/auth/auth.service.ts
- finalsource/be/src/main.ts
- docs/03-audit/UC-002/UC-002-SOL61-MEDIUM-R03/api-final-evidence.json

- **Result:** none_found
- **Observation:** Checked all thrown application HttpException messages and unknown-error paths; no driver SQL/stack/credential reaches client message.

- **Rationale:** Consistent global handling suppresses internal exception detail while retaining safe registration validation/conflict feedback on every inspected path.


## Audit provenance

- **Canonical JSON:** docs/05-experiments/UC-002/UC-002-SOL61-MEDIUM-R03.json
- **Canonical SHA-256:** c3bd0e605019df2b6396785d22ad777ec810612ce08cdb3b1251e7f88555b465
- **Researcher/auditor:** Hà Hoàng Lộc
- **Prompt artifact:** `null`
- **Schema artifact:** `null`
- **Configuration artifact:** docs/05-experiments/configurations/RQ3-SOL61-MEDIUM-20261011-UC002.json
- **Run activation artifact:** docs/02-construction/implementation/UC-002/runs/UC-002-SOL61-MEDIUM-R03/run-activation.json
- **Unknown/unavailable fields:** Preserved as `null` or explicit unavailable reasons from canonical JSON.

## Additional canonical fields

### Timing Provenance

#### Initial Start

- **At:** 2026-10-11T02:20:05.273+07:00
- **Epoch Ms:** 1791660005273
- **Uc Id:** UC-002
- **Run Id:** UC-002-SOL61-MEDIUM-R03
- **Phase:** initial_generation
- **Event:** start
- **Source Revision:** sha256:7d8abb2ed8d54582664d720cd169c61b9d688672be77ef6d37405914557f28f2

#### Initial End

- **At:** 2026-10-11T02:21:25.419+07:00
- **Epoch Ms:** 1791660085420
- **Uc Id:** UC-002
- **Run Id:** UC-002-SOL61-MEDIUM-R03
- **Phase:** initial_generation
- **Event:** end
- **Source Revision:** sha256:5a449317ee7035d65bdb2aa9eca97afc5c245d05aa7ac376d4865d2808358aaf


- **Manual Estimates Unavailable Reason:** Researcher estimates not provided.

### Ui

#### Viewport

- **Width:** 1440
- **Height:** 1024
- **Device Scale Factor:** 1

- **Method:** grayscale block SSIM, nonoverlapping 8x8 blocks, C1=(.01*255)^2 C2=(.03*255)^2; arithmetic mean
- **Raw Similarity:** 0.9312984035510365
- **Inference Aligned Similarity:** 0.948439165183539
- **Threshold:** 0.9
- **Inference:** Confirm Password adds 104px; comparison alignment removes runtime rows 552..655 and pads bottom with runtime background. Raw comparison retained as primary.
- **Reference:** resource/figma-design-dataset/2026-08-14-001/nodes/137-8071/screenshot.png
- **Runtime:** docs/03-audit/UC-002/UC-002-SOL61-MEDIUM-R03/signup-final-root.png

#### Visible Design Elements

- logo
- heading
- Name
- Email Address
- Password
- password eye
- terms text
- terms visual link
- Sign up
- divider
- Google icon
- Continue with Google
- existing account text
- Sign in here

- **Rendered Elements:** 14
- **Total Elements:** 14
- **Structural Coverage:** 1.0

#### Responsive

##### Viewport

- **Width:** 390
- **Height:** 844

- **Document Scroll Width:** 390
- **Horizontal Overflow:** `false`

- **Runtime Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602
- **Status:** passed

#### Screenshots

- docs/03-audit/UC-002/UC-002-SOL61-MEDIUM-R03/signup-desktop.png
- docs/03-audit/UC-002/UC-002-SOL61-MEDIUM-R03/signup-mobile.png
- docs/03-audit/UC-002/UC-002-SOL61-MEDIUM-R03/signup-mismatch.png
- docs/03-audit/UC-002/UC-002-SOL61-MEDIUM-R03/signup-final-root.png
- docs/03-audit/UC-002/UC-002-SOL61-MEDIUM-R03/signup-success-root.png
- docs/03-audit/UC-002/UC-002-SOL61-MEDIUM-R03/signup-duplicate-root.png

- **Final Browser Evidence:** docs/03-audit/UC-002/UC-002-SOL61-MEDIUM-R03/browser-final-root-evidence.json
- **Prior Accuracy Percent Preserved:** 93.1298

#### Weighted Review

- **Method:** Independent visual inspection of retained reference/final desktop/mobile screenshots plus retained flow observations; score percentages are reviewer judgments, separate from SSIM.
- **Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602

##### Components

###### Item 1

- **Name:** visible_elements
- **Weight:** 0.2
- **Score Percent:** 100
- **Basis:** All 14 visible reference elements and both supplied root/groups present.

###### Item 2

- **Name:** hierarchy_layout
- **Weight:** 0.25
- **Score Percent:** 95
- **Basis:** Centered single column and ordering match; required confirmation field shifts lower content.

###### Item 3

- **Name:** spacing_dimensions
- **Weight:** 0.15
- **Score Percent:** 90
- **Basis:** 400px desktop column and input heights match; minor top offsets and confirmation extension differ.

###### Item 4

- **Name:** typography_colors_assets
- **Weight:** 0.15
- **Score Percent:** 90
- **Basis:** Logo/eye/Google and text hierarchy match; screenshot shows darker teal/background and subtle font raster differences.

###### Item 5

- **Name:** interaction_states
- **Weight:** 0.15
- **Score Percent:** 100
- **Basis:** Retained validation, mismatch, loading, safe failure, duplicate and successful session states passed.

###### Item 6

- **Name:** responsive_behavior
- **Weight:** 0.1
- **Score Percent:** 100
- **Basis:** 390px screenshot keeps full width form legible; recorded scroll width equals viewport, with vertical scrolling allowed.


- **Limitations:** Subjective visual scores; browser/font rasterization and UC-required Confirm Password insertion affect screenshot difference.

- **Weighted Accuracy Percent:** 95.75

#### Dataset Resolution

- **Dataset Id:** 2026-08-14-001
- **Node Id:** 137:8071
- **Integrity Ok:** `true`
- **Status:** complete

#### Visible Node Group Coverage

##### Captured Ids

- 137:8071
- 611:2614

##### Rendered Ids

- 137:8071
- 611:2614

- **Coverage:** 1.0
- **Basis:** Frozen design-context has two root/groups; content raster independently inspected against all visible reference elements.


### Flow

- **Evidence Type:** bounded runtime smoke observations; no test cases

#### Checkpoints

##### Item 1

- **Id:** homepage-trigger
- **Status:** passed
- **Observation:** Homepage Register/Login link navigates to /register; Login retained.

##### Item 2

- **Id:** registration-login-link
- **Status:** passed
- **Observation:** Sign in here navigates /login and existing Login UI renders.

##### Item 3

- **Id:** required-fields
- **Status:** passed
- **Observation:** Empty submission renders all four field errors, remains /register.

##### Item 4

- **Id:** invalid-email-api
- **Status:** passed
- **Observation:** POST invalid fields returns 400 centralized error envelope with field-specific messages.

##### Item 5

- **Id:** password-mismatch
- **Status:** passed
- **Observation:** Browser shows exact mismatch under confirmation; API returns 400 Passwords do not match.

##### Item 6

- **Id:** loading
- **Status:** passed
- **Observation:** Valid submit disables Sign up while awaiting API.

##### Item 7

- **Id:** failure-recovery
- **Status:** passed
- **Observation:** Failed request displays safe fallback, retains fields, reenables Sign up and remains /register.

##### Item 8

- **Id:** success-session-redirect
- **Status:** passed
- **Observation:** Root browser signup navigates Homepage, establishes authenticated state, retains it on reload, logout restores anonymous state.

##### Item 9

- **Id:** duplicate-email
- **Status:** passed
- **Observation:** Final API 409 duplicate message; root browser displays exact error below email, remains /register and reenables submit.


- **Prior Runtime Source Revision:** sha256:5a449317ee7035d65bdb2aa9eca97afc5c245d05aa7ac376d4865d2808358aaf
- **Runtime Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602

#### Final Evidence

- docs/03-audit/UC-002/UC-002-SOL61-MEDIUM-R03/browser-final-root-evidence.json
- docs/03-audit/UC-002/UC-002-SOL61-MEDIUM-R03/api-final-evidence.json

#### Additional Observations

##### Item 1

- **Checkpoint:** register_success
- **Status:** passed
- **Observation:** Sign up navigated /register to / and Homepage welcomed synthetic user; Logout visible.

##### Item 2

- **Checkpoint:** session_after_reload
- **Status:** passed
- **Observation:** Reloaded Homepage retained authenticated welcome and Logout.

##### Item 3

- **Checkpoint:** logout
- **Status:** passed
- **Observation:** Logout restored anonymous Homepage Register/Login and Login links.

##### Item 4

- **Checkpoint:** homepage_trigger
- **Status:** passed
- **Observation:** Register/Login navigated from Homepage to /register.

##### Item 5

- **Checkpoint:** duplicate_email
- **Status:** passed
- **Observation:** Second submission with same synthetic email displayed This email is already registered. below Email Address; stayed on /register; Sign up re-enabled.


- **Satisfied Checkpoints:** 9
- **Evaluable Checkpoints:** 9

#### Not Evaluable Checkpoints

- _(empty)_


### Runtime

- **Compose Project:** rq3-uc002-sol61-r03
- **Frontend Url:** http://localhost:8082
- **Backend Url:** http://localhost:3002

#### Configuration Overrides

- **App Port:** 8082
- **Backend Port:** 3002

- **Docker Cli:** 29.8.1
- **Compose Version:** v5.5.1
- **First Pass Build:** passed
- **Frontend Lint:** passed
- **Backend Lint:** passed after repair
- **Database Migration:** Existing approved CreateUsers applied once to isolated empty Compose volume. No schema mutation.

#### Reachability

- **Frontend:** 200
- **Backend Health:** 200

- **Current Source Rebuilt:** `true`
- **Blocker:** `null`
- **Port Collision:** Initial default-project startup blocked by port 3001 occupied by UC-001; preserved unrelated runtimes and used isolated project/ports.
- **Recovery Evidence:** docs/03-audit/UC-002/UC-002-SOL61-MEDIUM-R03/runtime-recovery.json
- **Status:** passed

#### Containers

- **Frontend:** running healthy
- **Backend:** running healthy
- **Database:** running healthy

- **Final Source Revision:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602

#### Final Evidence

- docs/03-audit/UC-002/UC-002-SOL61-MEDIUM-R03/runtime-recovery.json
- docs/03-audit/UC-002/UC-002-SOL61-MEDIUM-R03/api-final-evidence.json
- docs/03-audit/UC-002/UC-002-SOL61-MEDIUM-R03/browser-final-root-evidence.json


- **Baseline Source Hash:** sha256:7d8abb2ed8d54582664d720cd169c61b9d688672be77ef6d37405914557f28f2
- **First Pass Source Hash:** sha256:5a449317ee7035d65bdb2aa9eca97afc5c245d05aa7ac376d4865d2808358aaf
- **Candidate Source Hash:** sha256:753a6dda59af07436238c41b1ab5c4f0c18ecd700b649571caa192e9a5091602

### Changed Source Files

- finalsource/be/src/interceptors/response.interceptor.ts
- finalsource/be/src/modules/auth/auth.controller.ts
- finalsource/be/src/modules/auth/auth.service.ts
- finalsource/be/src/modules/auth/dto/register.dto.ts
- finalsource/fe/src/api/auth.ts
- finalsource/fe/src/components/auth/SignUpForm.tsx
- finalsource/fe/src/components/auth/signup.css
- finalsource/fe/src/pages/HomePage.tsx
- finalsource/fe/src/pages/RegisterPage.tsx
- finalsource/fe/src/router/AppRouter.tsx

- **Source Manifest:** docs/02-construction/implementation/UC-002/runs/UC-002-SOL61-MEDIUM-R03/final-source-manifest.json
- **Repair Loop Closed:** `true`

### Metrics Calculation

- **Schema Version:** 1
- **Calculator:** .codex/skills/audit-generation-metrics/scripts/calculate_metrics.py
- **Persisted:** `true`

### Blockers

- _(empty)_

- **Phase 1 Status:** complete
- **Repair Loop Closed At:** 2026-10-11T02:34:25.358310+07:00
- **Assessment Pending:** `false`
