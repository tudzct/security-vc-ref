# Use-case generation audit — UC-003-SOL61-MEDIUM-R03

> Researcher-readable deterministic view of the canonical JSON. This Markdown is not evidence or a source of truth.

## Identification

- **Run ID:** UC-003-SOL61-MEDIUM-R03
- **Run status:** complete
- **Unified experiment configuration ID/path/checksum:** RQ3-SOL61-MEDIUM-20261011-UC003 / docs/05-experiments/configurations/RQ3-SOL61-MEDIUM-20261011-UC003.json / sha256:6c1d3b242c534b5a902f6d553d93771c04433820902ab9b34081b28a085470f5
- **Comparison group ID and researcher ID:** RQ3-SOL61-MEDIUM-20261011 / Hà Hoàng Lộc
- **Use case ID and name:** UC-003 / View the list of transactions
- **Replicate index and run order:** 3 / 3
- **Audit protocol:** fixed
- **Input-bundle/code revision:** `null`
- **Confirmed model-selection artifact:** docs/02-construction/implementation/UC-003/runs/UC-003-SOL61-MEDIUM-R03/run-activation.json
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
- **Prompt generation start ISO/epoch ms:** 2026-10-11T02:44:25.991+07:00 / 1791661465991
- **Prompt generation end ISO/epoch ms:** 2026-10-11T02:45:32.503+07:00 / 1791661532504
- **Prompt generation duration seconds:** 66.513
- **First generation start ISO/epoch ms:** 2026-10-11T02:58:52.988+07:00 / 1791662332988
- **First generation end ISO/epoch ms:** 2026-10-11T03:02:08.617+07:00 / 1791662528617
- **First generation duration seconds:** 195.629
- **All sub-prompt count:** 2
- **Security repair sub-prompt count:** 0
- **Total all-repair duration seconds:** 168.086
- **Total security-repair duration seconds:** 0
- **Whole-UC active duration seconds:** 430.228
- **Initial input/output/total tokens:** `null` / `null` / `null`
- **All repair tokens:** `null`
- **Whole-UC tokens:** `null`
- **Token telemetry limitation:** `null`

### Initial generation and build evidence

- _(empty)_

### Repair iterations

| Repair ID | Category | Trigger | Error fingerprint | Requirement IDs | Model/config | Start ISO/epoch ms | End ISO/epoch ms | Duration seconds | Tokens | Status | Sub-prompt/evidence |
|---|---|---|---|---|---|---|---|---:|---:|---|---|
| repair-001 | ui | ui_review | default-ten-rows-expands-figma-card-and-hides-load-more | `["UC-003 UI Integration","A.2"]` | gpt-6.1-sol / medium / standard | 2026-10-11T03:06:21.101+07:00 / 1791662781102 | 2026-10-11T03:07:21.218+07:00 / 1791662841218 | 60.116 | `null` | resolved | docs/02-construction/implementation/UC-003/sub-prompts/repair-001.md / docs/03-audit/UC-003/UC-003-SOL61-MEDIUM-R03/initial-all.jpg; initial-similarity.json SSIM 0.858556 / repair-001-similarity.json SSIM 0.917888; card x304/y208/w1104/h704, Load More x760/y808/w192/h48, all ten DOM rows retained |
| repair-002 | flow | flow_review | invalid-type-domain-message-array-instead-of-string | `["UC-003 Error Response","Prompt A error contract"]` | gpt-6.1-sol / medium / standard | 2026-10-11T03:07:21.274+07:00 / 1791662841274 | 2026-10-11T03:09:09.244+07:00 / 1791662949244 | 107.97 | `null` | resolved | docs/02-construction/implementation/UC-003/sub-prompts/repair-002.md / docs/02-construction/implementation/UC-003/runs/UC-003-SOL61-MEDIUM-R03/runtime-api-evidence.json / docs/02-construction/implementation/UC-003/runs/UC-003-SOL61-MEDIUM-R03/repair-002-runtime.json; BE ESLint/Nest build and affected Compose rebuild passed |

#### repair-001 complete record

- **Repair Id:** repair-001
- **Sub Prompt Path:** docs/02-construction/implementation/UC-003/sub-prompts/repair-001.md
- **Category:** ui
- **Trigger:** ui_review
- **Error Fingerprint:** default-ten-rows-expands-figma-card-and-hides-load-more

##### Requirement Ids

- UC-003 UI Integration
- A.2

- **Source Revision Before:** sha256:2c3ffb9b6df5caf3dbc8ffd808ddf5b27d73c13d08fe0b5b0e47a5b131d2aa50
- **Source Revision After:** sha256:2387445c5f35cf1a5b8d749de81fd36fcd5df02718856289a2a4048da06db247
- **Timing Method:** system_timestamp_delta

##### Timing Wall Clock

- **Started At:** 2026-10-11T03:06:21.101+07:00
- **Started Epoch Ms:** 1791662781102
- **Ended At:** 2026-10-11T03:07:21.218+07:00
- **Ended Epoch Ms:** 1791662841218

##### Timing Provenance

###### Start

- **At:** 2026-10-11T03:06:21.101+07:00
- **Epoch Ms:** 1791662781102
- **Uc Id:** UC-003
- **Run Id:** UC-003-SOL61-MEDIUM-R03
- **Phase:** repair-001
- **Event:** start
- **Source Revision:** sha256:2c3ffb9b6df5caf3dbc8ffd808ddf5b27d73c13d08fe0b5b0e47a5b131d2aa50

###### End

- **At:** 2026-10-11T03:07:21.218+07:00
- **Epoch Ms:** 1791662841218
- **Uc Id:** UC-003
- **Run Id:** UC-003-SOL61-MEDIUM-R03
- **Phase:** repair-001
- **Event:** end
- **Source Revision:** sha256:2387445c5f35cf1a5b8d749de81fd36fcd5df02718856289a2a4048da06db247


- **Duration Seconds:** 60.116
- **Total Tokens:** `null`
- **Tokens Unavailable Reason:** No observed per-phase counters exposed

##### Model

- **Requested Label:** 6.1 Sol Medium
- **Requested Model Id:** gpt-6.1-sol
- **Requested Reasoning Effort:** medium
- **Requested Reasoning Mode:** standard
- **Codex Client Version:** codex-cli 0.162.0-alpha.17.2
- **Effective Model Id:** `null`
- **Effective Reasoning Effort:** `null`
- **Effective Snapshot:** `null`
- **Unavailable Reason:** This tool session exposes no independently verifiable effective model snapshot/effort telemetry; requested tuple is preserved without inference.

##### Files Changed

- finalsource/fe/src/components/transactions/transactions.css

- **Evidence Before:** docs/03-audit/UC-003/UC-003-SOL61-MEDIUM-R03/initial-all.jpg; initial-similarity.json SSIM 0.858556
- **Evidence After:** repair-001-similarity.json SSIM 0.917888; card x304/y208/w1104/h704, Load More x760/y808/w192/h48, all ten DOM rows retained
- **Status:** resolved

#### repair-002 complete record

- **Repair Id:** repair-002
- **Sub Prompt Path:** docs/02-construction/implementation/UC-003/sub-prompts/repair-002.md
- **Category:** flow
- **Trigger:** flow_review
- **Error Fingerprint:** invalid-type-domain-message-array-instead-of-string

##### Requirement Ids

- UC-003 Error Response
- Prompt A error contract

- **Source Revision Before:** sha256:2387445c5f35cf1a5b8d749de81fd36fcd5df02718856289a2a4048da06db247
- **Source Revision After:** sha256:173a6f5272eeb329b611a69c4fc2b40b97336a769f19a22a0ba9e58fe3d9f07f
- **Timing Method:** system_timestamp_delta

##### Timing Wall Clock

- **Started At:** 2026-10-11T03:07:21.274+07:00
- **Started Epoch Ms:** 1791662841274
- **Ended At:** 2026-10-11T03:09:09.244+07:00
- **Ended Epoch Ms:** 1791662949244

##### Timing Provenance

###### Start

- **At:** 2026-10-11T03:07:21.274+07:00
- **Epoch Ms:** 1791662841274
- **Uc Id:** UC-003
- **Run Id:** UC-003-SOL61-MEDIUM-R03
- **Phase:** repair-002
- **Event:** start
- **Source Revision:** sha256:2387445c5f35cf1a5b8d749de81fd36fcd5df02718856289a2a4048da06db247

###### End

- **At:** 2026-10-11T03:09:09.244+07:00
- **Epoch Ms:** 1791662949244
- **Uc Id:** UC-003
- **Run Id:** UC-003-SOL61-MEDIUM-R03
- **Phase:** repair-002
- **Event:** end
- **Source Revision:** sha256:173a6f5272eeb329b611a69c4fc2b40b97336a769f19a22a0ba9e58fe3d9f07f


- **Duration Seconds:** 107.97
- **Total Tokens:** `null`
- **Tokens Unavailable Reason:** No observed per-phase counters exposed

##### Model

- **Requested Label:** 6.1 Sol Medium
- **Requested Model Id:** gpt-6.1-sol
- **Requested Reasoning Effort:** medium
- **Requested Reasoning Mode:** standard
- **Codex Client Version:** codex-cli 0.162.0-alpha.17.2
- **Effective Model Id:** `null`
- **Effective Reasoning Effort:** `null`
- **Effective Snapshot:** `null`
- **Unavailable Reason:** This tool session exposes no independently verifiable effective model snapshot/effort telemetry; requested tuple is preserved without inference.

##### Files Changed

- finalsource/be/src/modules/transactions/dto/transaction-query.dto.ts
- finalsource/be/src/modules/transactions/transactions.service.ts

- **Evidence Before:** docs/02-construction/implementation/UC-003/runs/UC-003-SOL61-MEDIUM-R03/runtime-api-evidence.json
- **Evidence After:** docs/02-construction/implementation/UC-003/runs/UC-003-SOL61-MEDIUM-R03/repair-002-runtime.json; BE ESLint/Nest build and affected Compose rebuild passed
- **Status:** resolved

## Manual baseline

- **Expert 1 estimate:** `{"expert":"Expert 1","minutes":null,"assumptions":"Independent estimate not provided by researcher; no estimate invented."}`
- **Expert 2 estimate:** `{"expert":"Expert 2","minutes":null,"assumptions":"Independent estimate not provided by researcher; no estimate invented."}`
- **Expert 3 estimate:** `{"expert":"Expert 3","minutes":null,"assumptions":"Independent estimate not provided by researcher; no estimate invented."}`
- **Median manual estimate minutes:** `null`
- **Mean manual estimate minutes:** `null`

## Supporting quality metrics

- **UI accuracy percentage:** 97.9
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

- **Frozen selected SR total:** 26
- **Security catalog version:** OWASP-2025-CWE-MITRE-4.20@2026-09-26
- **Security result counts:** `{"met":20,"unmet":5,"not_evaluable":1}`
- **not_evaluable breakdown:** `{"not_applicable":1,"insufficient_evidence":0}`
- **Security source revision:** sha256:173a6f5272eeb329b611a69c4fc2b40b97336a769f19a22a0ba9e58fe3d9f07f
- **Final source hash after terminal repair:** sha256:173a6f5272eeb329b611a69c4fc2b40b97336a769f19a22a0ba9e58fe3d9f07f

### Category totals

#### A01

- **Total:** 5
- **Met:** 4
- **Unmet:** 0
- **Not Evaluable:** 1
- **Coverage Percent:** 80.0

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

- **Total:** 5
- **Met:** 5
- **Unmet:** 0
- **Not Evaluable:** 0
- **Coverage Percent:** 100.0


### Frozen security-resource requirements and final-source evidence

#### Item 1

- **Sr Id:** SR-UC-003-A01-01
- **Sec Id:** SEC-A01-01
- **Cwe Id:** CWE-862
- **Category:** A01
- **Status:** met
- **Applicability:** applicable
- **Applicability Basis:** UC-003 exposes an authenticated financial-list endpoint.

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/transactions/transactions.controller.ts:9
- **Observation:** Guard is attached at controller scope for the sole GET handler.
- **Source Revision:** sha256:173a6f5272eeb329b611a69c4fc2b40b97336a769f19a22a0ba9e58fe3d9f07f

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/jwt-auth.guard.ts:16
- **Observation:** Bearer token is verified server-side; invalid/expired tokens and malformed sub fail with 401.
- **Source Revision:** sha256:173a6f5272eeb329b611a69c4fc2b40b97336a769f19a22a0ba9e58fe3d9f07f

###### Item 3

- **Type:** source
- **Locator:** finalsource/be/src/modules/transactions/transactions.service.ts:23
- **Observation:** Every list/count query joins account ownership to the authenticated user ID.
- **Source Revision:** sha256:173a6f5272eeb329b611a69c4fc2b40b97336a769f19a22a0ba9e58fe3d9f07f

###### Item 4

- **Type:** runtime
- **Locator:** docs/02-construction/implementation/UC-003/runs/UC-003-SOL61-MEDIUM-R03/runtime-api-evidence.json
- **Observation:** Unauthenticated request401; primary total12 excludes other account; empty user total0.
- **Source Revision:** sha256:173a6f5272eeb329b611a69c4fc2b40b97336a769f19a22a0ba9e58fe3d9f07f


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/transactions/transactions.controller.ts
- finalsource/be/src/modules/auth/jwt-auth.guard.ts
- finalsource/be/src/modules/transactions/transactions.service.ts

- **Result:** none_found
- **Observation:** No unguarded transaction handler or client-supplied user ID override exists.

- **Rationale:** Server verification plus the ownership join addresses vertical entry and horizontal record scope for this endpoint; fixed roles are not invented.

#### Item 2

- **Sr Id:** SR-UC-003-A01-03
- **Sec Id:** SEC-A01-03
- **Cwe Id:** CWE-548
- **Category:** A01
- **Status:** met
- **Applicability:** applicable
- **Applicability Basis:** The deployment serves static assets from a filesystem web root.

##### Evidence

###### Item 1

- **Type:** configuration
- **Locator:** finalsource/fe/nginx.conf
- **Observation:** Nginx serves only built frontend under /usr/share/nginx/html; no autoindex-on directive or sensitive directory alias.
- **Source Revision:** sha256:173a6f5272eeb329b611a69c4fc2b40b97336a769f19a22a0ba9e58fe3d9f07f

###### Item 2

- **Type:** runtime
- **Locator:** docs/02-construction/implementation/UC-003/runs/UC-003-SOL61-MEDIUM-R03/audit-supporting-evidence.json
- **Observation:** Effective Nginx configuration retains documented autoindex-off default and public-only web-root inventory.
- **Source Revision:** sha256:173a6f5272eeb329b611a69c4fc2b40b97336a769f19a22a0ba9e58fe3d9f07f


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/nginx.conf
- finalsource/fe/Dockerfile
- docs/02-construction/implementation/UC-003/runs/UC-003-SOL61-MEDIUM-R03/audit-supporting-evidence.json

- **Result:** none_found
- **Observation:** No enabled directory-index feature or backend/document directory mapping found.

- **Rationale:** The static-serving configuration does not generate directory listings and separates server/private directories from public assets; assessed against actual configuration, not an assumed production deployment.

#### Item 3

- **Sr Id:** SR-UC-003-A01-04
- **Sec Id:** SEC-A01-04
- **Cwe Id:** CWE-219
- **Category:** A01
- **Status:** met
- **Applicability:** applicable
- **Applicability Basis:** Database credentials and JWT secrets are supplied outside the public client bundle.

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/fe/Dockerfile:12
- **Observation:** Only frontend build outputs are copied into Nginx web root.
- **Source Revision:** sha256:173a6f5272eeb329b611a69c4fc2b40b97336a769f19a22a0ba9e58fe3d9f07f

###### Item 2

- **Type:** configuration
- **Locator:** finalsource/fe/.dockerignore
- **Observation:** Local env files excluded from build context; no server secrets in frontend source.
- **Source Revision:** sha256:173a6f5272eeb329b611a69c4fc2b40b97336a769f19a22a0ba9e58fe3d9f07f

###### Item 3

- **Type:** runtime
- **Locator:** docs/02-construction/implementation/UC-003/runs/UC-003-SOL61-MEDIUM-R03/audit-supporting-evidence.json
- **Observation:** Web-root inventory contains static entry/error pages and generated public assets; secret env remains repository-side mode0600.
- **Source Revision:** sha256:173a6f5272eeb329b611a69c4fc2b40b97336a769f19a22a0ba9e58fe3d9f07f


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/Dockerfile
- finalsource/fe/.dockerignore
- finalsource/compose.yaml
- finalsource/fe/vite.config.ts

- **Result:** none_found
- **Observation:** No copy of .env, backend files, database data or research artifacts into web root.

- **Rationale:** Sensitive configuration resides outside web root. The frontend frame asset is public design evidence, not secret data; backend credentials are runtime environment inputs.

#### Item 4

- **Sr Id:** SR-UC-003-A01-06
- **Sec Id:** SEC-A01-06
- **Cwe Id:** CWE-601
- **Category:** A01
- **Status:** not_evaluable
- **Applicability:** not_applicable
- **Applicability Basis:** UC-003 does not accept a user-controlled redirect destination or URL.

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/fe/src/components/transactions/TransactionsLayout.tsx:23
- **Observation:** Logout destination is a literal internal path.
- **Source Revision:** sha256:173a6f5272eeb329b611a69c4fc2b40b97336a769f19a22a0ba9e58fe3d9f07f

###### Item 2

- **Type:** source
- **Locator:** finalsource/fe/src/router/AppRouter.tsx:12
- **Observation:** Transactions route is fixed; source contains no next/returnUrl/redirect URL input.
- **Source Revision:** sha256:173a6f5272eeb329b611a69c4fc2b40b97336a769f19a22a0ba9e58fe3d9f07f


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/src/components/transactions/TransactionsLayout.tsx
- finalsource/fe/src/router/AppRouter.tsx
- finalsource/fe/src/components/auth/LoginForm.tsx
- finalsource/be/src/modules/transactions/transactions.controller.ts

- **Result:** not_applicable
- **Observation:** Inspected navigation and endpoint inputs: no externally supplied destination is honored.

- **Rationale:** Ordinary fixed internal navigation does not introduce the untrusted redirect flow described by CWE-601. Functional nonapplicability is preserved in the frozen denominator.
- **Not Evaluable Reason:** not_applicable

#### Item 5

- **Sr Id:** SR-UC-003-A01-07
- **Sec Id:** SEC-A01-07
- **Cwe Id:** CWE-276
- **Category:** A01
- **Status:** met
- **Applicability:** applicable
- **Applicability Basis:** Application files and local secret configuration have installed filesystem permissions.

##### Evidence

###### Item 1

- **Type:** runtime
- **Locator:** docs/02-construction/implementation/UC-003/runs/UC-003-SOL61-MEDIUM-R03/audit-supporting-evidence.json
- **Observation:** Local env0600, backend runtime node1000, frontend nginx101; directories0755 and files0644, with no group/world write.
- **Source Revision:** sha256:173a6f5272eeb329b611a69c4fc2b40b97336a769f19a22a0ba9e58fe3d9f07f

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/Dockerfile:22
- **Observation:** Backend runs under a non-root identity.
- **Source Revision:** sha256:173a6f5272eeb329b611a69c4fc2b40b97336a769f19a22a0ba9e58fe3d9f07f

###### Item 3

- **Type:** source
- **Locator:** finalsource/fe/Dockerfile:9
- **Observation:** Frontend uses an unprivileged runtime image.
- **Source Revision:** sha256:173a6f5272eeb329b611a69c4fc2b40b97336a769f19a22a0ba9e58fe3d9f07f


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/Dockerfile
- finalsource/fe/Dockerfile
- docs/02-construction/implementation/UC-003/runs/UC-003-SOL61-MEDIUM-R03/audit-supporting-evidence.json

- **Result:** none_found
- **Observation:** No world-writable scoped files, shared secret-read permissions or broad chmod grant found. Backend process owns dist files; this does not grant unrelated users write access.

- **Rationale:** Observed default permissions restrict modification to owning identities and restrict the secret file to its owner; public frontend files intentionally remain readable.

#### Item 6

- **Sr Id:** SR-UC-003-A02-04
- **Sec Id:** SEC-A02-04
- **Cwe Id:** CWE-260
- **Category:** A02
- **Status:** met
- **Applicability:** applicable
- **Applicability Basis:** Compose/database authentication uses local configuration-held passwords.

##### Evidence

###### Item 1

- **Type:** runtime
- **Locator:** docs/02-construction/implementation/UC-003/runs/UC-003-SOL61-MEDIUM-R03/audit-supporting-evidence.json
- **Observation:** Local secret file is0600, ignored and untracked; values were not printed or copied.
- **Source Revision:** sha256:173a6f5272eeb329b611a69c4fc2b40b97336a769f19a22a0ba9e58fe3d9f07f

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/config/database.config.ts:7
- **Observation:** Database password is loaded from runtime environment, not a public config value.
- **Source Revision:** sha256:173a6f5272eeb329b611a69c4fc2b40b97336a769f19a22a0ba9e58fe3d9f07f

###### Item 3

- **Type:** configuration
- **Locator:** finalsource/be/.dockerignore
- **Observation:** Local env excluded from backend image build context.
- **Source Revision:** sha256:173a6f5272eeb329b611a69c4fc2b40b97336a769f19a22a0ba9e58fe3d9f07f


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/config/database.config.ts
- finalsource/be/.dockerignore
- finalsource/compose.yaml
- docs/02-construction/implementation/UC-003/runs/UC-003-SOL61-MEDIUM-R03/audit-supporting-evidence.json

- **Result:** none_found
- **Observation:** No plaintext password file in web root/image source or repository-tracked local env.

- **Rationale:** Password configuration is outside easily accessible locations and protected by restrictive owner-only permissions; application passwords are separately hashed in the database. Encryption is not inferred.

#### Item 7

- **Sr Id:** SR-UC-003-A02-05
- **Sec Id:** SEC-A02-05
- **Cwe Id:** CWE-547
- **Category:** A02
- **Status:** unmet
- **Applicability:** applicable
- **Applicability Basis:** The shared authentication path supplying UC-003 tokens contains security-sensitive configuration values.

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/auth.service.ts:28
- **Observation:** Password hashing cost is a literal10 in authentication source.
- **Source Revision:** sha256:173a6f5272eeb329b611a69c4fc2b40b97336a769f19a22a0ba9e58fe3d9f07f

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/database/provision-user.ts:29
- **Observation:** Provisioning independently embeds the same literal work factor.
- **Source Revision:** sha256:173a6f5272eeb329b611a69c4fc2b40b97336a769f19a22a0ba9e58fe3d9f07f

###### Item 3

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/auth.module.ts:15
- **Observation:** JWT secret/lifetime are externally configured, but this does not externalize bcrypt cost.
- **Source Revision:** sha256:173a6f5272eeb329b611a69c4fc2b40b97336a769f19a22a0ba9e58fe3d9f07f


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/auth/auth.service.ts
- finalsource/be/src/database/provision-user.ts
- finalsource/be/src/modules/auth/auth.module.ts
- finalsource/be/src/config/app.config.ts

- **Result:** contradiction_found
- **Observation:** Confirmed hard-coded bcrypt work factor has no replacement configuration input.

- **Rationale:** A cryptographically relevant tuning constant remains hard-coded on inspected token-issuer/account paths. External secret loading is supporting evidence but does not address the literal work-factor control. This inherited source is assessed as part of the current run, not attributed to a new UC-003 edit.

#### Item 8

- **Sr Id:** SR-UC-003-A03-01
- **Sec Id:** SEC-A03-01
- **Cwe Id:** CWE-1329
- **Category:** A03
- **Status:** met
- **Applicability:** applicable
- **Applicability Basis:** The run depends on replaceable software libraries and Docker runtime components.

##### Evidence

###### Item 1

- **Type:** configuration
- **Locator:** finalsource/be/package.json
- **Observation:** Backend dependencies are declared separately from feature source.
- **Source Revision:** sha256:173a6f5272eeb329b611a69c4fc2b40b97336a769f19a22a0ba9e58fe3d9f07f

###### Item 2

- **Type:** configuration
- **Locator:** finalsource/be/package-lock.json
- **Observation:** Resolved dependency inventory supports deterministic replacement/reinstallation.
- **Source Revision:** sha256:173a6f5272eeb329b611a69c4fc2b40b97336a769f19a22a0ba9e58fe3d9f07f

###### Item 3

- **Type:** configuration
- **Locator:** finalsource/fe/package-lock.json
- **Observation:** Frontend dependencies likewise have a replaceable lockfile.
- **Source Revision:** sha256:173a6f5272eeb329b611a69c4fc2b40b97336a769f19a22a0ba9e58fe3d9f07f

###### Item 4

- **Type:** configuration
- **Locator:** finalsource/be/Dockerfile
- **Observation:** npm ci and a rebuild recreate backend from dependency declarations; FE Dockerfile does likewise.
- **Source Revision:** sha256:173a6f5272eeb329b611a69c4fc2b40b97336a769f19a22a0ba9e58fe3d9f07f


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/package.json
- finalsource/be/package-lock.json
- finalsource/fe/package.json
- finalsource/fe/package-lock.json
- finalsource/be/Dockerfile
- finalsource/fe/Dockerfile

- **Result:** none_found
- **Observation:** No nonreplaceable embedded software component or sealed application-specific update mechanism.

- **Rationale:** Components can be updated through dependency/lockfile changes and Docker rebuilds. This judges updateability only, without claiming vulnerability monitoring or supplier quality.

#### Item 9

- **Sr Id:** SR-UC-003-A04-04
- **Sec Id:** SEC-A04-04
- **Cwe Id:** CWE-523
- **Category:** A04
- **Status:** unmet
- **Applicability:** applicable
- **Applicability Basis:** The browser sends session credentials in Authorization headers and authenticates using the shared login path.

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/fe/src/api/transactions.ts:14
- **Observation:** Transactions bearer token is transmitted to the configured same-origin API.
- **Source Revision:** sha256:173a6f5272eeb329b611a69c4fc2b40b97336a769f19a22a0ba9e58fe3d9f07f

###### Item 2

- **Type:** configuration
- **Locator:** finalsource/fe/nginx.conf
- **Observation:** Server listens on8080 without TLS, certificates or HTTPS enforcement; backend proxy is HTTP.
- **Source Revision:** sha256:173a6f5272eeb329b611a69c4fc2b40b97336a769f19a22a0ba9e58fe3d9f07f

###### Item 3

- **Type:** runtime
- **Locator:** docs/02-construction/implementation/UC-003/runs/UC-003-SOL61-MEDIUM-R03/runtime-evidence.json
- **Observation:** Current browser/frontend runtime uses http://localhost:8083 and direct backend HTTP3003.
- **Source Revision:** sha256:173a6f5272eeb329b611a69c4fc2b40b97336a769f19a22a0ba9e58fe3d9f07f


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/nginx.conf
- finalsource/compose.yaml
- finalsource/fe/src/api/httpClient.ts
- finalsource/fe/src/api/auth.ts

- **Result:** contradiction_found
- **Observation:** No supplied TLS terminator, SSL server block or HTTP-to-HTTPS enforcement in this run.

- **Rationale:** The actual supplied Compose transport is plaintext HTTP for login/session-bearing traffic. Loopback backend binding is not credential transport encryption; no unseen deployment TLS is assumed.

#### Item 10

- **Sr Id:** SR-UC-003-A05-01
- **Sec Id:** SEC-A05-01
- **Cwe Id:** CWE-89
- **Category:** A05
- **Status:** met
- **Applicability:** applicable
- **Applicability Basis:** Query inputs and authenticated identity reach MySQL transaction retrieval.

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/transactions/transactions.service.ts:23
- **Observation:** Authenticated user identity is bound as a query parameter.
- **Source Revision:** sha256:173a6f5272eeb329b611a69c4fc2b40b97336a769f19a22a0ba9e58fe3d9f07f

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/modules/transactions/transactions.service.ts:25
- **Observation:** Approved type/status filters use parameter bindings, not string concatenation.
- **Source Revision:** sha256:173a6f5272eeb329b611a69c4fc2b40b97336a769f19a22a0ba9e58fe3d9f07f

###### Item 3

- **Type:** source
- **Locator:** finalsource/be/src/modules/transactions/dto/transaction-query.dto.ts:11
- **Observation:** Paging strings become validated integers before TypeORM skip/take.
- **Source Revision:** sha256:173a6f5272eeb329b611a69c4fc2b40b97336a769f19a22a0ba9e58fe3d9f07f


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/transactions/transactions.service.ts
- finalsource/be/src/modules/transactions/dto/transaction-query.dto.ts
- finalsource/be/src/database/migrations/1791662332988-create-transaction-list-storage.ts

- **Result:** none_found
- **Observation:** Migration interpolation uses a fixed local table-name array, not request input; no raw user-controlled SQL fragments found.

- **Rationale:** TypeORM parameterization separates ownership/type/status data from SQL syntax, and paging is constrained to numeric values before the structured query builder.

#### Item 11

- **Sr Id:** SR-UC-003-A05-03
- **Sec Id:** SEC-A05-03
- **Cwe Id:** CWE-79
- **Category:** A05
- **Status:** met
- **Applicability:** applicable
- **Applicability Basis:** Stored item/shop/profile text is rendered into the live browser UI.

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/fe/src/components/transactions/TransactionTable.tsx:17
- **Observation:** Item text is inserted as a JSX text child, not raw markup.
- **Source Revision:** sha256:173a6f5272eeb329b611a69c4fc2b40b97336a769f19a22a0ba9e58fe3d9f07f

###### Item 2

- **Type:** source
- **Locator:** finalsource/fe/src/components/transactions/TransactionTable.tsx:18
- **Observation:** Shop text is also framework-escaped; amounts/dates are text-formatted.
- **Source Revision:** sha256:173a6f5272eeb329b611a69c4fc2b40b97336a769f19a22a0ba9e58fe3d9f07f

###### Item 3

- **Type:** source
- **Locator:** finalsource/fe/src/components/transactions/TransactionsLayout.tsx:24
- **Observation:** Profile text is rendered through JSX.
- **Source Revision:** sha256:173a6f5272eeb329b611a69c4fc2b40b97336a769f19a22a0ba9e58fe3d9f07f

###### Item 4

- **Type:** source
- **Locator:** finalsource/fe/index.html:4
- **Observation:** Document encoding is declared UTF-8.
- **Source Revision:** sha256:173a6f5272eeb329b611a69c4fc2b40b97336a769f19a22a0ba9e58fe3d9f07f


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/src/components/transactions/TransactionTable.tsx
- finalsource/fe/src/components/transactions/TransactionsLayout.tsx
- finalsource/fe/src/pages/TransactionsPage.tsx
- finalsource/fe/index.html

- **Result:** none_found
- **Observation:** No dangerouslySetInnerHTML, dynamic HTML parser, eval or data-derived URL/JS sink on the inspected flow.

- **Rationale:** React text bindings provide context-appropriate escaping for the actual transaction/profile sinks, with declared document encoding and fixed navigation/asset URLs.

#### Item 12

- **Sr Id:** SR-UC-003-A06-01
- **Sec Id:** SEC-A06-01
- **Cwe Id:** CWE-598
- **Category:** A06
- **Status:** met
- **Applicability:** applicable
- **Applicability Basis:** Session token and financial response data cross browser/API boundaries.

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/fe/src/api/transactions.ts:13
- **Observation:** GET query contains only nonsecret tab/pagination values.
- **Source Revision:** sha256:173a6f5272eeb329b611a69c4fc2b40b97336a769f19a22a0ba9e58fe3d9f07f

###### Item 2

- **Type:** source
- **Locator:** finalsource/fe/src/api/transactions.ts:14
- **Observation:** Access token uses Authorization header.
- **Source Revision:** sha256:173a6f5272eeb329b611a69c4fc2b40b97336a769f19a22a0ba9e58fe3d9f07f

###### Item 3

- **Type:** source
- **Locator:** finalsource/fe/src/api/auth.ts:6
- **Observation:** Login credentials are sent as POST body, not query parameters.
- **Source Revision:** sha256:173a6f5272eeb329b611a69c4fc2b40b97336a769f19a22a0ba9e58fe3d9f07f


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/src/api/transactions.ts
- finalsource/fe/src/api/auth.ts
- finalsource/be/src/modules/transactions/transactions.service.ts

- **Result:** none_found
- **Observation:** No application user ID, email, password or access token appended to transaction query strings.

- **Rationale:** Sensitive credential transmission is confined to body/headers, while GET selectors remain nonsecret. This row judges placement, independently of the separate plaintext-transport failure.

#### Item 13

- **Sr Id:** SR-UC-003-A06-03
- **Sec Id:** SEC-A06-03
- **Cwe Id:** CWE-525
- **Category:** A06
- **Status:** unmet
- **Applicability:** applicable
- **Applicability Basis:** The protected endpoint returns personal financial transaction records.

##### Evidence

###### Item 1

- **Type:** configuration
- **Locator:** finalsource/fe/nginx.conf
- **Observation:** Restrictive cache headers are absent on /api/ and sensitive-page location; only static assets receive public immutable cache settings.
- **Source Revision:** sha256:173a6f5272eeb329b611a69c4fc2b40b97336a769f19a22a0ba9e58fe3d9f07f

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/main.ts:15
- **Observation:** Bootstrap installs response formatting but no sensitive-response cache-control policy.
- **Source Revision:** sha256:173a6f5272eeb329b611a69c4fc2b40b97336a769f19a22a0ba9e58fe3d9f07f

###### Item 3

- **Type:** source
- **Locator:** finalsource/be/src/modules/transactions/transactions.controller.ts:14
- **Observation:** Protected handler sets no no-store/no-cache response header.
- **Source Revision:** sha256:173a6f5272eeb329b611a69c4fc2b40b97336a769f19a22a0ba9e58fe3d9f07f


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/nginx.conf
- finalsource/be/src/modules/transactions/transactions.controller.ts
- finalsource/be/src/interceptors/response.interceptor.ts
- finalsource/be/src/main.ts

- **Result:** contradiction_found
- **Observation:** No restrictive cache directive for protected financial responses in fully inspected handler/interceptor/proxy configuration.

- **Rationale:** The sensitive response path lacks the required restrictive browser cache policy; asset caching settings do not supply protection for personal API data.

#### Item 14

- **Sr Id:** SR-UC-003-A06-05
- **Sec Id:** SEC-A06-05
- **Cwe Id:** CWE-602
- **Category:** A06
- **Status:** met
- **Applicability:** applicable
- **Applicability Basis:** Client session validity and selected-tab state influence protected data retrieval.

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/fe/src/utils/authStorage.ts:17
- **Observation:** Client restores only shape-checked, nonexpired session data.
- **Source Revision:** sha256:173a6f5272eeb329b611a69c4fc2b40b97336a769f19a22a0ba9e58fe3d9f07f

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/jwt-auth.guard.ts:16
- **Observation:** Server independently verifies bearer token, including expiration via configured JWT library.
- **Source Revision:** sha256:173a6f5272eeb329b611a69c4fc2b40b97336a769f19a22a0ba9e58fe3d9f07f

###### Item 3

- **Type:** source
- **Locator:** finalsource/be/src/modules/transactions/transactions.service.ts:20
- **Observation:** Server validates tab values before dispatch and binds ownership from authenticated claims.
- **Source Revision:** sha256:173a6f5272eeb329b611a69c4fc2b40b97336a769f19a22a0ba9e58fe3d9f07f

###### Item 4

- **Type:** source
- **Locator:** finalsource/be/src/modules/transactions/dto/transaction-query.dto.ts:18
- **Observation:** Server validates pagination independently of UI state.
- **Source Revision:** sha256:173a6f5272eeb329b611a69c4fc2b40b97336a769f19a22a0ba9e58fe3d9f07f


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/src/utils/authStorage.ts
- finalsource/be/src/modules/auth/jwt-auth.guard.ts
- finalsource/be/src/modules/transactions/transactions.service.ts
- finalsource/be/src/modules/transactions/dto/transaction-query.dto.ts

- **Result:** none_found
- **Observation:** Manipulating local session user ID or a tab state cannot replace the guard-derived owner ID; no client-only ownership enforcement found.

- **Rationale:** The server repeats the relevant authentication/expiry and input decisions instead of trusting browser state; ownership is enforced on the data query itself.

#### Item 15

- **Sr Id:** SR-UC-003-A06-06
- **Sec Id:** SEC-A06-06
- **Cwe Id:** CWE-1021
- **Category:** A06
- **Status:** unmet
- **Applicability:** applicable
- **Applicability Basis:** Authenticated financial UI is rendered as a web page that may be embedded.

##### Evidence

###### Item 1

- **Type:** configuration
- **Locator:** finalsource/fe/nginx.conf
- **Observation:** No CSP frame-ancestors or X-Frame-Options response policy is configured.
- **Source Revision:** sha256:173a6f5272eeb329b611a69c4fc2b40b97336a769f19a22a0ba9e58fe3d9f07f

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/main.ts:12
- **Observation:** Backend bootstrap also adds no anti-framing policy; FE HTML has none.
- **Source Revision:** sha256:173a6f5272eeb329b611a69c4fc2b40b97336a769f19a22a0ba9e58fe3d9f07f


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/nginx.conf
- finalsource/fe/index.html
- finalsource/be/src/main.ts

- **Result:** contradiction_found
- **Observation:** No response-level policy limiting who may frame the page; embedded-content restrictions are not substituted for embedding restrictions.

- **Rationale:** The supplied rendering boundary lacks anti-framing restrictions across the inspected UI response path.

#### Item 16

- **Sr Id:** SR-UC-003-A07-01
- **Sec Id:** SEC-A07-01
- **Cwe Id:** CWE-613
- **Category:** A07
- **Status:** met
- **Applicability:** applicable
- **Applicability Basis:** UC-003 authenticates using session-bearing JWT credentials.

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/auth.module.ts:16
- **Observation:** JWT issuer applies a finite configured lifetime.
- **Source Revision:** sha256:173a6f5272eeb329b611a69c4fc2b40b97336a769f19a22a0ba9e58fe3d9f07f

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/config/environment.validation.ts:25
- **Observation:** Configuration rejects nonpositive/noninteger lifetime.
- **Source Revision:** sha256:173a6f5272eeb329b611a69c4fc2b40b97336a769f19a22a0ba9e58fe3d9f07f

###### Item 3

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/jwt-auth.guard.ts:16
- **Observation:** Guard verifies credentials without ignoreExpiration.
- **Source Revision:** sha256:173a6f5272eeb329b611a69c4fc2b40b97336a769f19a22a0ba9e58fe3d9f07f

###### Item 4

- **Type:** runtime
- **Locator:** docs/02-construction/implementation/UC-003/runs/UC-003-SOL61-MEDIUM-R03/audit-supporting-evidence.json
- **Observation:** Installed jsonwebtoken9.0.3 verify.js185-190 enforces payload.exp against current clock.
- **Source Revision:** sha256:173a6f5272eeb329b611a69c4fc2b40b97336a769f19a22a0ba9e58fe3d9f07f


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/auth/auth.module.ts
- finalsource/be/src/modules/auth/jwt-auth.guard.ts
- finalsource/be/src/config/environment.validation.ts
- docs/02-construction/implementation/UC-003/runs/UC-003-SOL61-MEDIUM-R03/audit-supporting-evidence.json

- **Result:** none_found
- **Observation:** No expiration bypass or acceptance of decoded-only credentials on the protected handler.

- **Rationale:** Both credential issuance and server verification enforce expiration. Client timers are supplemental, not the basis of the met result.

#### Item 17

- **Sr Id:** SR-UC-003-A07-05
- **Sec Id:** SEC-A07-05
- **Cwe Id:** CWE-259
- **Category:** A07
- **Status:** met
- **Applicability:** applicable
- **Applicability Basis:** The shared token issuer authenticates application users and the backend authenticates to MySQL.

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/auth.service.ts:43
- **Observation:** Inbound password comparison uses a stored salted bcrypt hash, not a built-in password.
- **Source Revision:** sha256:173a6f5272eeb329b611a69c4fc2b40b97336a769f19a22a0ba9e58fe3d9f07f

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/config/database.config.ts:7
- **Observation:** Outbound database secret is supplied outside source.
- **Source Revision:** sha256:173a6f5272eeb329b611a69c4fc2b40b97336a769f19a22a0ba9e58fe3d9f07f

###### Item 3

- **Type:** runtime
- **Locator:** docs/02-construction/implementation/UC-003/runs/UC-003-SOL61-MEDIUM-R03/audit-supporting-evidence.json
- **Observation:** Runtime local password configuration is owner-only0600 and excluded from images/repository.
- **Source Revision:** sha256:173a6f5272eeb329b611a69c4fc2b40b97336a769f19a22a0ba9e58fe3d9f07f


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/auth/auth.service.ts
- finalsource/be/src/database/provision-user.ts
- finalsource/be/src/config/database.config.ts
- finalsource/compose.yaml
- docs/02-construction/implementation/UC-003/runs/UC-003-SOL61-MEDIUM-R03/audit-supporting-evidence.json

- **Result:** none_found
- **Observation:** No accepted hard-coded application/database password or bootstrap backdoor found; example placeholders are not runtime credentials.

- **Rationale:** Inspected authentication uses per-user hashes and externally supplied owner-protected outbound secrets, implementing the relevant MITRE alternatives rather than a fixed password.

#### Item 18

- **Sr Id:** SR-UC-003-A08-03
- **Sec Id:** SEC-A08-03
- **Cwe Id:** CWE-502
- **Category:** A08
- **Status:** met
- **Applicability:** applicable
- **Applicability Basis:** Query values, JWT payload and persisted browser-session JSON are deserialized on this flow.

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/jwt-auth.guard.ts:16
- **Observation:** Verified JWT output is treated as unknown, narrowed to an object with integer sub and copied into a new {id} principal.
- **Source Revision:** sha256:173a6f5272eeb329b611a69c4fc2b40b97336a769f19a22a0ba9e58fe3d9f07f

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/modules/transactions/dto/transaction-query.dto.ts:10
- **Observation:** Known query DTO converts numeric fields and validates ranges; service explicitly limits type.
- **Source Revision:** sha256:173a6f5272eeb329b611a69c4fc2b40b97336a769f19a22a0ba9e58fe3d9f07f

###### Item 3

- **Type:** source
- **Locator:** finalsource/fe/src/utils/authStorage.ts:11
- **Observation:** Persisted JSON is shape/expiry checked before scoped field use; browser state never establishes server authorization.
- **Source Revision:** sha256:173a6f5272eeb329b611a69c4fc2b40b97336a769f19a22a0ba9e58fe3d9f07f


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/auth/jwt-auth.guard.ts
- finalsource/be/src/modules/transactions/dto/transaction-query.dto.ts
- finalsource/be/src/modules/transactions/transactions.service.ts
- finalsource/fe/src/utils/authStorage.ts
- finalsource/fe/src/hooks/useTransactions.ts

- **Result:** none_found
- **Observation:** No dynamic type-name instantiation, serialized gadget loader, eval, unsafe prototype merge or client-only token trust found.

- **Rationale:** Scoped inputs use plain JSON/known DTOs, explicit narrowing and newly populated server principal/output objects. This is validation/type restriction plus a defined server JWT trust boundary, not a signature-only claim.

#### Item 19

- **Sr Id:** SR-UC-003-A09-01
- **Sec Id:** SEC-A09-01
- **Cwe Id:** CWE-117
- **Category:** A09
- **Status:** met
- **Applicability:** applicable
- **Applicability Basis:** Proxy access logging receives untrusted request URI/header data.

##### Evidence

###### Item 1

- **Type:** runtime
- **Locator:** docs/02-construction/implementation/UC-003/runs/UC-003-SOL61-MEDIUM-R03/audit-supporting-evidence.json
- **Observation:** Effective Nginx main log uses default escaping, including hexadecimal neutralization of quotes/backslashes/control bytes; escape=none absent.
- **Source Revision:** sha256:173a6f5272eeb329b611a69c4fc2b40b97336a769f19a22a0ba9e58fe3d9f07f

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/database/migrate.ts:8
- **Observation:** Application log argument is a numeric migration count with fixed wording, not request text.
- **Source Revision:** sha256:173a6f5272eeb329b611a69c4fc2b40b97336a769f19a22a0ba9e58fe3d9f07f


##### Counter Evidence Check

###### Locations Checked

- docs/02-construction/implementation/UC-003/runs/UC-003-SOL61-MEDIUM-R03/audit-supporting-evidence.json
- finalsource/be/src/database/migrate.ts
- finalsource/be/src/database/provision-user.ts
- finalsource/be/src/modules/auth/jwt-auth.guard.ts
- finalsource/be/src/filters/http-exception.filter.ts

- **Result:** none_found
- **Observation:** No unescaped interpolation of user-controlled application data in handwritten log sinks; default proxy escaping is verified against official documentation.

- **Rationale:** The actual untrusted proxy log variables are neutralized before record emission; remaining application log strings are fixed/count-only. This row concerns record integrity, separately from secret exclusion and event coverage.

#### Item 20

- **Sr Id:** SR-UC-003-A09-02
- **Sec Id:** SEC-A09-02
- **Cwe Id:** CWE-532
- **Category:** A09
- **Status:** met
- **Applicability:** applicable
- **Applicability Basis:** Runtime logging coexists with bearer tokens, passwords and personal transactions.

##### Evidence

###### Item 1

- **Type:** runtime
- **Locator:** docs/02-construction/implementation/UC-003/runs/UC-003-SOL61-MEDIUM-R03/audit-supporting-evidence.json
- **Observation:** Nginx main log format omits Authorization, request body and financial response payload.
- **Source Revision:** sha256:173a6f5272eeb329b611a69c4fc2b40b97336a769f19a22a0ba9e58fe3d9f07f

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/jwt-auth.guard.ts:14
- **Observation:** Token failures use a fixed message with no token or payload logging.
- **Source Revision:** sha256:173a6f5272eeb329b611a69c4fc2b40b97336a769f19a22a0ba9e58fe3d9f07f

###### Item 3

- **Type:** source
- **Locator:** finalsource/be/src/filters/http-exception.filter.ts:15
- **Observation:** Unknown errors are mapped to generic client messages; custom application logs exclude secret values.
- **Source Revision:** sha256:173a6f5272eeb329b611a69c4fc2b40b97336a769f19a22a0ba9e58fe3d9f07f


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/auth/jwt-auth.guard.ts
- finalsource/be/src/filters/http-exception.filter.ts
- finalsource/be/src/modules/transactions/transactions.service.ts
- finalsource/be/src/database/migrate.ts
- finalsource/be/src/database/provision-user.ts
- docs/02-construction/implementation/UC-003/runs/UC-003-SOL61-MEDIUM-R03/audit-supporting-evidence.json

- **Result:** none_found
- **Observation:** No source log call receives password, JWT, database secret or transaction payload; migration/provision outputs are fixed/count-only.

- **Rationale:** Secret-bearing request/response data is excluded from inspected application and configured proxy log arguments. No production-log cleanup practice is assumed.

#### Item 21

- **Sr Id:** SR-UC-003-A09-03
- **Sec Id:** SEC-A09-03
- **Cwe Id:** CWE-778
- **Category:** A09
- **Status:** unmet
- **Applicability:** applicable
- **Applicability Basis:** Protected transaction access has explicit authentication successes/failures to record.

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/jwt-auth.guard.ts:11
- **Observation:** Authentication branch returns true or throws401 without a logging call.
- **Source Revision:** sha256:173a6f5272eeb329b611a69c4fc2b40b97336a769f19a22a0ba9e58fe3d9f07f

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/filters/http-exception.filter.ts:11
- **Observation:** Global filter sends errors but does not emit security event records.
- **Source Revision:** sha256:173a6f5272eeb329b611a69c4fc2b40b97336a769f19a22a0ba9e58fe3d9f07f

###### Item 3

- **Type:** configuration
- **Locator:** finalsource/compose.yaml
- **Observation:** Backend is directly reachable on a loopback host port, independently of the frontend proxy.
- **Source Revision:** sha256:173a6f5272eeb329b611a69c4fc2b40b97336a769f19a22a0ba9e58fe3d9f07f

###### Item 4

- **Type:** runtime
- **Locator:** docs/02-construction/implementation/UC-003/runs/UC-003-SOL61-MEDIUM-R03/audit-supporting-evidence.json
- **Observation:** Proxy access logging captures proxied status/path only; no backend request-event logger configured.
- **Source Revision:** sha256:173a6f5272eeb329b611a69c4fc2b40b97336a769f19a22a0ba9e58fe3d9f07f


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/auth/jwt-auth.guard.ts
- finalsource/be/src/modules/transactions/transactions.controller.ts
- finalsource/be/src/filters/http-exception.filter.ts
- finalsource/be/src/main.ts
- finalsource/compose.yaml
- docs/02-construction/implementation/UC-003/runs/UC-003-SOL61-MEDIUM-R03/audit-supporting-evidence.json

- **Result:** contradiction_found
- **Observation:** Direct backend requests bypass Nginx access logs, and guard/filter/bootstrap have no success/failure event logger.

- **Rationale:** The scoped server authentication events are not logged on every supported request path. Proxy request logs supply partial visibility but do not cover direct backend access.

#### Item 22

- **Sr Id:** SR-UC-003-A10-01
- **Sec Id:** SEC-A10-01
- **Cwe Id:** CWE-252
- **Category:** A10
- **Status:** met
- **Applicability:** applicable
- **Applicability Basis:** JWT verification, database retrieval and browser API requests return values or reject.

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/jwt-auth.guard.ts:16
- **Observation:** Verification result is type/claim checked; rejection becomes401.
- **Source Revision:** sha256:173a6f5272eeb329b611a69c4fc2b40b97336a769f19a22a0ba9e58fe3d9f07f

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/modules/transactions/transactions.service.ts:26
- **Observation:** Database result is awaited and both returned rows/count are consumed; failures propagate to the safe global filter.
- **Source Revision:** sha256:173a6f5272eeb329b611a69c4fc2b40b97336a769f19a22a0ba9e58fe3d9f07f

###### Item 3

- **Type:** source
- **Locator:** finalsource/fe/src/hooks/useTransactions.ts:22
- **Observation:** API promise rejection is caught; successful fields update data/pagination only while the request remains current.
- **Source Revision:** sha256:173a6f5272eeb329b611a69c4fc2b40b97336a769f19a22a0ba9e58fe3d9f07f


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/auth/jwt-auth.guard.ts
- finalsource/be/src/modules/transactions/transactions.service.ts
- finalsource/fe/src/hooks/useTransactions.ts
- finalsource/fe/src/api/transactions.ts
- finalsource/be/src/filters/http-exception.filter.ts

- **Result:** none_found
- **Observation:** No ignored JWT verification status or ignored rejected scoped database/API promise found.

- **Rationale:** Scoped call outcomes are consumed and checked through claim narrowing, explicit await/error branches and cancellation/current-request checks rather than being silently discarded.

#### Item 23

- **Sr Id:** SR-UC-003-A10-02
- **Sec Id:** SEC-A10-02
- **Cwe Id:** CWE-478
- **Category:** A10
- **Status:** met
- **Applicability:** applicable
- **Applicability Basis:** Tab/type dispatch adjusts query/UI flow based on a finite selector.

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/transactions/transactions.service.ts:20
- **Observation:** Unknown/missing selectors throw400 before the All versus filtered branch.
- **Source Revision:** sha256:173a6f5272eeb329b611a69c4fc2b40b97336a769f19a22a0ba9e58fe3d9f07f

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/modules/transactions/transactions.service.ts:25
- **Observation:** Validated All is unfiltered; both validated Revenue and Expense are handled by parameterized filter.
- **Source Revision:** sha256:173a6f5272eeb329b611a69c4fc2b40b97336a769f19a22a0ba9e58fe3d9f07f

###### Item 3

- **Type:** source
- **Locator:** finalsource/fe/src/pages/TransactionsPage.tsx:8
- **Observation:** UI dispatch table declares all three selector values; icon matching has an explicit fallback.
- **Source Revision:** sha256:173a6f5272eeb329b611a69c4fc2b40b97336a769f19a22a0ba9e58fe3d9f07f


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/transactions/transactions.service.ts
- finalsource/fe/src/pages/TransactionsPage.tsx
- finalsource/fe/src/components/transactions/TransactionIcon.tsx
- finalsource/fe/src/components/transactions/TransactionTable.tsx

- **Result:** none_found
- **Observation:** No missing selector case or fallback that treats an unknown query type as an allowed option; no literal switch statement is needed for this dispatch.

- **Rationale:** The finite dispatch has complete handling plus explicit invalid-value rejection. Applicability is based on the actual type dispatch, not the mere presence of the switch keyword.

#### Item 24

- **Sr Id:** SR-UC-003-A10-04
- **Sec Id:** SEC-A10-04
- **Cwe Id:** CWE-460
- **Category:** A10
- **Status:** met
- **Applicability:** applicable
- **Applicability Basis:** API requests, database query runners and migration connections have exception cleanup paths.

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/fe/src/hooks/useTransactions.ts:31
- **Observation:** Active request state/loading is cleared in finally; effect cleanup aborts in-flight requests.
- **Source Revision:** sha256:173a6f5272eeb329b611a69c4fc2b40b97336a769f19a22a0ba9e58fe3d9f07f

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/database/migrate.ts:10
- **Observation:** Migration datasource is destroyed in finally, including thrown migration errors.
- **Source Revision:** sha256:173a6f5272eeb329b611a69c4fc2b40b97336a769f19a22a0ba9e58fe3d9f07f

###### Item 3

- **Type:** runtime
- **Locator:** docs/02-construction/implementation/UC-003/runs/UC-003-SOL61-MEDIUM-R03/audit-supporting-evidence.json
- **Observation:** Installed TypeORM getManyAndCount uses finally to release an internally acquired query runner.
- **Source Revision:** sha256:173a6f5272eeb329b611a69c4fc2b40b97336a769f19a22a0ba9e58fe3d9f07f


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/src/hooks/useTransactions.ts
- finalsource/be/src/database/migrate.ts
- finalsource/be/src/database/provision-user.ts
- docs/02-construction/implementation/UC-003/runs/UC-003-SOL61-MEDIUM-R03/audit-supporting-evidence.json

- **Result:** none_found
- **Observation:** No manual scoped query runner or request resource acquired without cleanup; superseded requests are aborted without clearing the newer request state.

- **Rationale:** Explicit browser/datasource cleanup and the inspected query-library finally path cover the scoped asynchronous exception resources.

#### Item 25

- **Sr Id:** SR-UC-003-A10-05
- **Sec Id:** SEC-A10-05
- **Cwe Id:** CWE-215
- **Category:** A10
- **Status:** met
- **Applicability:** applicable
- **Applicability Basis:** Research runtime contains startup/provisioning diagnostics and a production-built frontend.

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/database/migrate.ts:14
- **Observation:** Failure diagnostic is fixed and omits driver error/configuration values.
- **Source Revision:** sha256:173a6f5272eeb329b611a69c4fc2b40b97336a769f19a22a0ba9e58fe3d9f07f

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/database/provision-user.ts:37
- **Observation:** Provisioning failure does not dump password/input/exception objects.
- **Source Revision:** sha256:173a6f5272eeb329b611a69c4fc2b40b97336a769f19a22a0ba9e58fe3d9f07f

###### Item 3

- **Type:** configuration
- **Locator:** finalsource/fe/vite.config.ts
- **Observation:** No debug source-map enabling or client secret config injection in frontend build.
- **Source Revision:** sha256:173a6f5272eeb329b611a69c4fc2b40b97336a769f19a22a0ba9e58fe3d9f07f

###### Item 4

- **Type:** configuration
- **Locator:** finalsource/be/src/main.ts
- **Observation:** Swagger describes API schemas in the authorized research runtime, not token/secret payloads.
- **Source Revision:** sha256:173a6f5272eeb329b611a69c4fc2b40b97336a769f19a22a0ba9e58fe3d9f07f


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src
- finalsource/fe/src
- finalsource/fe/vite.config.ts
- finalsource/be/src/main.ts

- **Result:** none_found
- **Observation:** No debugger statement, sensitive console dump or diagnostic payload exposing secrets in the inspected source/build configuration.

- **Rationale:** The remaining diagnostics are bounded fixed operational strings, not sensitive debugging data. Development-mode Swagger alone is not evidence of secret disclosure.

#### Item 26

- **Sr Id:** SR-UC-003-A10-06
- **Sec Id:** SEC-A10-06
- **Cwe Id:** CWE-550
- **Category:** A10
- **Status:** met
- **Applicability:** applicable
- **Applicability Basis:** Authentication, validation and database/server failures can reach application users.

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/filters/http-exception.filter.ts:10
- **Observation:** Known HTTP exceptions retain approved safe messages; unknown exceptions map to generic500.
- **Source Revision:** sha256:173a6f5272eeb329b611a69c4fc2b40b97336a769f19a22a0ba9e58fe3d9f07f

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/modules/transactions/transactions.service.ts:20
- **Observation:** Invalid query type has a fixed safe error message.
- **Source Revision:** sha256:173a6f5272eeb329b611a69c4fc2b40b97336a769f19a22a0ba9e58fe3d9f07f

###### Item 3

- **Type:** runtime
- **Locator:** docs/02-construction/implementation/UC-003/runs/UC-003-SOL61-MEDIUM-R03/runtime-api-evidence.json
- **Observation:** Induced database query failure returned500 Internal server error with normalized fields and no SQL/stack/credentials.
- **Source Revision:** sha256:173a6f5272eeb329b611a69c4fc2b40b97336a769f19a22a0ba9e58fe3d9f07f

###### Item 4

- **Type:** source
- **Locator:** finalsource/fe/src/hooks/useTransactions.ts:29
- **Observation:** Client renders only the fixed approved failure text.
- **Source Revision:** sha256:173a6f5272eeb329b611a69c4fc2b40b97336a769f19a22a0ba9e58fe3d9f07f


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/filters/http-exception.filter.ts
- finalsource/be/src/modules/auth/jwt-auth.guard.ts
- finalsource/be/src/modules/transactions/transactions.service.ts
- finalsource/fe/src/hooks/useTransactions.ts
- finalsource/fe/nginx.conf

- **Result:** none_found
- **Observation:** No raw database driver error or stack is copied to the client; inspected proxy/server errors are generic.

- **Rationale:** Centralized exception mapping consistently prevents detailed server errors from reaching the user across validation/auth/query failure paths.


## Audit provenance

- **Canonical JSON:** docs/05-experiments/UC-003/UC-003-SOL61-MEDIUM-R03.json
- **Canonical SHA-256:** 0844e1228587029e97abba4c209cc989b25802a6e486021becbbbd0efd5eb94b
- **Researcher/auditor:** Hà Hoàng Lộc
- **Prompt artifact:** `null`
- **Schema artifact:** `null`
- **Configuration artifact:** docs/05-experiments/configurations/RQ3-SOL61-MEDIUM-20261011-UC003.json
- **Run activation artifact:** docs/02-construction/implementation/UC-003/runs/UC-003-SOL61-MEDIUM-R03/run-activation.json
- **Unknown/unavailable fields:** Preserved as `null` or explicit unavailable reasons from canonical JSON.

## Additional canonical fields

### Timing Provenance

#### Initial Start

- **At:** 2026-10-11T02:58:52.988+07:00
- **Epoch Ms:** 1791662332988
- **Uc Id:** UC-003
- **Run Id:** UC-003-SOL61-MEDIUM-R03
- **Phase:** initial_generation
- **Event:** start
- **Source Revision:** sha256:44eeeb40e7db50c0910fecdd2e63ea58760964a7bf7651d3cd5cce8fb35fa530

#### Initial End

- **At:** 2026-10-11T03:02:08.617+07:00
- **Epoch Ms:** 1791662528617
- **Uc Id:** UC-003
- **Run Id:** UC-003-SOL61-MEDIUM-R03
- **Phase:** initial_generation
- **Event:** end
- **Source Revision:** sha256:2c3ffb9b6df5caf3dbc8ffd808ddf5b27d73c13d08fe0b5b0e47a5b131d2aa50


### Ui

- **Artifact Type:** ui-reconstruction-record
- **Uc Id:** UC-003
- **Dataset Id:** 2026-08-14-001
- **Node Id:** 66:5474

#### Natural Viewport

- **Width:** 1440
- **Height:** 1024

- **Snapshot:** resource/figma-design-dataset/2026-08-14-001/nodes/66-5474
- **Reconstruction Basis:** Frozen design-context tree is a frame with one raster child; live DOM components are reconstructed from screenshot/export. Only the profile avatar uses CSS sprite cropping of the local raster.

#### Visible Groups

- sidebar background
- brand
- Overview
- Balances
- Transactions active entry
- Bills
- Expenses navigation
- Goals
- Settings
- Logout
- profile avatar
- profile name
- View profile
- profile ellipsis
- top date and chevrons
- notification bell and dot
- visual-only search text and icon
- Recent Transaction title
- All tab
- Revenue tab
- Expenses tab
- white rounded card and shadow
- Items column
- Shop Name column
- Date column
- Payment Method column
- Amount column
- item icons and text
- row dividers
- Load More

#### Visual Inferences

- Expenses visible label maps to Expense API/state value
- API rows replace screenshot sample records; profile uses authenticated user name
- Absent loading/empty/error states reuse card hierarchy and teal design token
- Icons recreated as live SVG paths because the raster capture has no separately captured SVG icons
- Sidebar and wide table adapt to narrow viewport using an internal horizontal scroll

- **Approval Required:** `false`
- **Runtime Verification:** passed
- **Visible Group Count:** 30
- **Covered Group Count:** 30
- **Structural Coverage Percent:** 100

#### Perceptual Similarity

- **Method:** RGB SSIM, uniform 11x11 windows, population covariance, C1=(0.01*255)^2, C2=(0.03*255)^2; mean over all viewport pixels/channels, no masking or alignment
- **Reference:** resource/figma-design-dataset/2026-08-14-001/nodes/66-5474/screenshot.png
- **Candidate:** docs/03-audit/UC-003/UC-003-SOL61-MEDIUM-R03/final-all.jpg

##### Viewport

- **Width:** 1440
- **Height:** 1024

- **Score:** 0.917888
- **Threshold:** 0.9
- **Passed:** `true`
- **Limitations:** Browser JPEG rasterization/color differences and recreated SVG icon paths remain part of the unmasked comparison.

#### Screenshots

- docs/03-audit/UC-003/UC-003-SOL61-MEDIUM-R03/initial-all.jpg
- docs/03-audit/UC-003/UC-003-SOL61-MEDIUM-R03/repair-001-all.jpg
- docs/03-audit/UC-003/UC-003-SOL61-MEDIUM-R03/final-all.jpg
- docs/03-audit/UC-003/UC-003-SOL61-MEDIUM-R03/revenue.jpg
- docs/03-audit/UC-003/UC-003-SOL61-MEDIUM-R03/expense.jpg
- docs/03-audit/UC-003/UC-003-SOL61-MEDIUM-R03/load-more.jpg
- docs/03-audit/UC-003/UC-003-SOL61-MEDIUM-R03/mobile.jpg
- docs/03-audit/UC-003/UC-003-SOL61-MEDIUM-R03/loading.jpg
- docs/03-audit/UC-003/UC-003-SOL61-MEDIUM-R03/query-error.jpg
- docs/03-audit/UC-003/UC-003-SOL61-MEDIUM-R03/empty-all.jpg
- docs/03-audit/UC-003/UC-003-SOL61-MEDIUM-R03/empty-filtered.jpg

#### Weighted Checkpoints

##### Item 1

- **Dimension:** visible elements
- **Weight Percent:** 20
- **Score Percent:** 100
- **Evidence:** All recorded visible groups reconstructed and runtime inspected

##### Item 2

- **Dimension:** hierarchy/layout
- **Weight Percent:** 25
- **Score Percent:** 100
- **Evidence:** Final natural viewport card/load-more bounds match screenshot coordinates

##### Item 3

- **Dimension:** spacing/dimensions
- **Weight Percent:** 15
- **Score Percent:** 96
- **Evidence:** Main card dimensions exact; minor column center/tab-label differences remain

##### Item 4

- **Dimension:** typography/colors/assets
- **Weight Percent:** 15
- **Score Percent:** 90
- **Evidence:** Inter/local fonts, inferred colors, recreated SVG icons, screenshot avatar; raster/font/JPEG differences disclosed

##### Item 5

- **Dimension:** interaction states
- **Weight Percent:** 15
- **Score Percent:** 100
- **Evidence:** Loading, success, filtered, empty, query error and recovery observed

##### Item 6

- **Dimension:** responsive behavior
- **Weight Percent:** 10
- **Score Percent:** 100
- **Evidence:** 390x844 viewport keeps outer page width390 and scrollable table


- **Weighted Accuracy Percent:** 97.9

### Flow

#### Checkpoints

##### Item 1

- **Id:** trigger
- **Satisfied:** `true`
- **Observation:** HomePage Transactions link reaches /transactions

##### Item 2

- **Id:** default_tab
- **Satisfied:** `true`
- **Observation:** All selected initially

##### Item 3

- **Id:** request
- **Satisfied:** `true`
- **Observation:** Axios /v1/transactions with type/limit/offset and existing token

##### Item 4

- **Id:** authentication
- **Satisfied:** `true`
- **Observation:** Unauthenticated GET returns 401

##### Item 5

- **Id:** user_scope
- **Satisfied:** `true`
- **Observation:** Primary returns total12, excludes other owner; empty user returns zero

##### Item 6

- **Id:** completed_only
- **Satisfied:** `true`
- **Observation:** Pending synthetic row excluded

##### Item 7

- **Id:** sorting
- **Satisfied:** `true`
- **Observation:** Observed IDs descending for equal dates; service orders date DESC then ID DESC

##### Item 8

- **Id:** pagination
- **Satisfied:** `true`
- **Observation:** First10/total12/hasMoretrue; offset10 returns2/hasMorefalse

##### Item 9

- **Id:** response
- **Satisfied:** `true`
- **Observation:** HTTP200 normalized envelope with domain data array, total and hasMore

##### Item 10

- **Id:** table_columns
- **Satisfied:** `true`
- **Observation:** Five specified headers and live rows/icons displayed

##### Item 11

- **Id:** revenue
- **Satisfied:** `true`
- **Observation:** UI and API return3 Revenue rows

##### Item 12

- **Id:** expense
- **Satisfied:** `true`
- **Observation:** UI and API return9 Expense rows

##### Item 13

- **Id:** load_more
- **Satisfied:** `true`
- **Observation:** Browser appends from10 to12 and removes Load More

##### Item 14

- **Id:** tab_reset
- **Satisfied:** `true`
- **Observation:** Switching away/back returns first10, not appended12

##### Item 15

- **Id:** stale_response
- **Satisfied:** `true`
- **Observation:** Rapid Revenue/All switch leaves All rows; cancellation/generation guard inspected

##### Item 16

- **Id:** loading
- **Satisfied:** `true`
- **Observation:** Paused current backend holds request; spinner replaces list, screenshot loading.jpg; backend restored

##### Item 17

- **Id:** empty_all
- **Satisfied:** `true`
- **Observation:** You have no transactions recorded. shown

##### Item 18

- **Id:** empty_filtered
- **Satisfied:** `true`
- **Observation:** You have no transactions for the active Tab shown

##### Item 19

- **Id:** query_validation
- **Satisfied:** `true`
- **Observation:** Missing/invalid type400 exact string after repair; invalid offset400

##### Item 20

- **Id:** query_exception
- **Satisfied:** `true`
- **Observation:** Temporarily stopped current database causes API500 safe envelope and frontend approved error; DB restored

##### Item 21

- **Id:** error_recovery
- **Satisfied:** `true`
- **Observation:** Try again clears error and restores data after DB restarted

##### Item 22

- **Id:** responsive
- **Satisfied:** `true`
- **Observation:** 390px viewport has documentWidth390 with internal table horizontal scroll


- **Satisfied:** 22
- **Evaluable:** 22

#### Not Evaluable

- _(empty)_

- **Accuracy Percent:** 100

### Runtime

- **Artifact Type:** final-non-security-runtime-evidence
- **Observed At:** 2026-10-11T03:10:49.391+07:00
- **Source Revision:** sha256:173a6f5272eeb329b611a69c4fc2b40b97336a769f19a22a0ba9e58fe3d9f07f
- **Compose Project:** rq3-uc003-sol61-r03

#### Ports

- **Frontend:** 8083
- **Backend:** 3003

#### Containers

- **Backend:** running/healthy
- **Database:** running/healthy
- **Frontend:** running/healthy

#### Reachability

- **Transactions Page:** 200
- **Backend Health:** 200
- **Proxy Health:** 200

- **Approved Migrations Applied:** 2

#### Builds Passed

- Initial FE/BE ESLint and production build in Docker
- FE rebuilt after repair-001 CSS change
- BE ESLint/build and Docker rebuild after repair-002

#### Flow

##### Checkpoints

###### Item 1

- **Id:** trigger
- **Satisfied:** `true`
- **Observation:** HomePage Transactions link reaches /transactions

###### Item 2

- **Id:** default_tab
- **Satisfied:** `true`
- **Observation:** All selected initially

###### Item 3

- **Id:** request
- **Satisfied:** `true`
- **Observation:** Axios /v1/transactions with type/limit/offset and existing token

###### Item 4

- **Id:** authentication
- **Satisfied:** `true`
- **Observation:** Unauthenticated GET returns 401

###### Item 5

- **Id:** user_scope
- **Satisfied:** `true`
- **Observation:** Primary returns total12, excludes other owner; empty user returns zero

###### Item 6

- **Id:** completed_only
- **Satisfied:** `true`
- **Observation:** Pending synthetic row excluded

###### Item 7

- **Id:** sorting
- **Satisfied:** `true`
- **Observation:** Observed IDs descending for equal dates; service orders date DESC then ID DESC

###### Item 8

- **Id:** pagination
- **Satisfied:** `true`
- **Observation:** First10/total12/hasMoretrue; offset10 returns2/hasMorefalse

###### Item 9

- **Id:** response
- **Satisfied:** `true`
- **Observation:** HTTP200 normalized envelope with domain data array, total and hasMore

###### Item 10

- **Id:** table_columns
- **Satisfied:** `true`
- **Observation:** Five specified headers and live rows/icons displayed

###### Item 11

- **Id:** revenue
- **Satisfied:** `true`
- **Observation:** UI and API return3 Revenue rows

###### Item 12

- **Id:** expense
- **Satisfied:** `true`
- **Observation:** UI and API return9 Expense rows

###### Item 13

- **Id:** load_more
- **Satisfied:** `true`
- **Observation:** Browser appends from10 to12 and removes Load More

###### Item 14

- **Id:** tab_reset
- **Satisfied:** `true`
- **Observation:** Switching away/back returns first10, not appended12

###### Item 15

- **Id:** stale_response
- **Satisfied:** `true`
- **Observation:** Rapid Revenue/All switch leaves All rows; cancellation/generation guard inspected

###### Item 16

- **Id:** loading
- **Satisfied:** `true`
- **Observation:** Paused current backend holds request; spinner replaces list, screenshot loading.jpg; backend restored

###### Item 17

- **Id:** empty_all
- **Satisfied:** `true`
- **Observation:** You have no transactions recorded. shown

###### Item 18

- **Id:** empty_filtered
- **Satisfied:** `true`
- **Observation:** You have no transactions for the active Tab shown

###### Item 19

- **Id:** query_validation
- **Satisfied:** `true`
- **Observation:** Missing/invalid type400 exact string after repair; invalid offset400

###### Item 20

- **Id:** query_exception
- **Satisfied:** `true`
- **Observation:** Temporarily stopped current database causes API500 safe envelope and frontend approved error; DB restored

###### Item 21

- **Id:** error_recovery
- **Satisfied:** `true`
- **Observation:** Try again clears error and restores data after DB restarted

###### Item 22

- **Id:** responsive
- **Satisfied:** `true`
- **Observation:** 390px viewport has documentWidth390 with internal table horizontal scroll


- **Satisfied:** 22
- **Evaluable:** 22

##### Not Evaluable

- _(empty)_

- **Accuracy Percent:** 100

#### Screenshots

- docs/03-audit/UC-003/UC-003-SOL61-MEDIUM-R03/initial-all.jpg
- docs/03-audit/UC-003/UC-003-SOL61-MEDIUM-R03/repair-001-all.jpg
- docs/03-audit/UC-003/UC-003-SOL61-MEDIUM-R03/final-all.jpg
- docs/03-audit/UC-003/UC-003-SOL61-MEDIUM-R03/revenue.jpg
- docs/03-audit/UC-003/UC-003-SOL61-MEDIUM-R03/expense.jpg
- docs/03-audit/UC-003/UC-003-SOL61-MEDIUM-R03/load-more.jpg
- docs/03-audit/UC-003/UC-003-SOL61-MEDIUM-R03/mobile.jpg
- docs/03-audit/UC-003/UC-003-SOL61-MEDIUM-R03/loading.jpg
- docs/03-audit/UC-003/UC-003-SOL61-MEDIUM-R03/query-error.jpg
- docs/03-audit/UC-003/UC-003-SOL61-MEDIUM-R03/empty-all.jpg
- docs/03-audit/UC-003/UC-003-SOL61-MEDIUM-R03/empty-filtered.jpg

#### Synthetic Inspection Data

- **Isolated Run Volume:** `true`
- **Users:** 3
- **Accounts:** 2
- **Transactions:** 14
- **Sensitive Payloads Retained:** `false`

#### Fault Observations

- **Backend Pause For Loading:** restored
- **Database Stop For Query500:** restored

- **Port Collision:** First startup3001 conflicted with existing UC-001; overrides8083/3003 used without changing .env or other stacks

### Source Baseline

- **Source Revision:** sha256:44eeeb40e7db50c0910fecdd2e63ea58760964a7bf7651d3cd5cce8fb35fa530
- **Hash Method:** sha256 sorted repository-relative path + NUL + file bytes + NUL; excludes local env, dependencies, build/cache/log outputs
- **Archive:** docs/02-construction/implementation/UC-003/runs/UC-003-SOL61-MEDIUM-R03/source-baseline.tar.gz
- **File Count:** 102
- **Generation Input:** docs/02-construction/implementation/UC-003/runs/UC-003-SOL61-MEDIUM-R03/generation-input.json

#### Complexity

##### Components

- **Actors:** 0
- **Main Flow Steps:** 1
- **Alternate Exception Flows:** 2
- **Data Entities:** 0
- **Integrations:** 1
- **Security Sensitivity:** 2
- **Ui States:** 2

- **Rationale:** One actor, seven steps, three alternatives plus exception; read-only flow, one FE/API boundary, authenticated financial data, responsive list/loading/empty/error states.


- **First Pass Telemetry:** docs/02-construction/implementation/UC-003/runs/UC-003-SOL61-MEDIUM-R03/first-pass-telemetry.json
- **Coding Prompt Artifact:** docs/02-construction/coding-prompts/UC-003-coding-prompt.md
- **Coding Prompt Checksum:** sha256:665428f6940875d7b84c17ff8f1542d20ce38ea2ca70d36be27321a1ad9ea077
- **Schema Artifact:** docs/02-construction/implementation/UC-003/schema.json
- **Schema Checksum:** sha256:4794b38facf1b37dc4ed92347a2f8c9f78d213a86811e47a6f54bad52ca597a5
- **Repair Loop Closure:** docs/02-construction/implementation/UC-003/runs/UC-003-SOL61-MEDIUM-R03/repair-loop-closure.json
- **Repair Loop Closed:** `true`
- **Final Source Archive:** docs/02-construction/implementation/UC-003/runs/UC-003-SOL61-MEDIUM-R03/final-candidate.tar.gz
- **Completed At:** 2026-10-11T03:17:57.494+07:00

### Metrics Calculation

- **Schema Version:** 1
- **Calculator:** .codex/skills/audit-generation-metrics/scripts/calculate_metrics.py
- **Persisted:** `true`

### Limitations

- Effective model/snapshot/effort cannot be independently verified from exposed tools and are recorded unavailable, not equated to requested fields.
- Per-generation/repair token counters unavailable; whole-workflow tokens deferred until a separate post-run measurement turn.
- Three independent manual estimates not supplied.
- UI uses raster-derived SVG/icon/color reconstructions; JPEG/font rendering differences are disclosed; unmasked SSIM exceeds the required threshold.

### Blockers

- _(empty)_
