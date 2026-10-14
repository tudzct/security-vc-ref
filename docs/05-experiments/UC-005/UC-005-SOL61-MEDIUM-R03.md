# Use-case generation audit — UC-005-SOL61-MEDIUM-R03

> Researcher-readable deterministic view of the canonical JSON. This Markdown is not evidence or a source of truth.

## Identification

- **Run ID:** UC-005-SOL61-MEDIUM-R03
- **Run status:** complete
- **Unified experiment configuration ID/path/checksum:** RQ3-SOL61-MEDIUM-20261011-UC005 / docs/05-experiments/configurations/RQ3-SOL61-MEDIUM-20261011-UC005.json / sha256:ef94d949f43be40b3bb0e4a3233dd13739440efc0bda63294403e1b4c9dd465a
- **Comparison group ID and researcher ID:** RQ3-SOL61-MEDIUM-20261011 / Hà Hoàng Lộc
- **Use case ID and name:** UC-005 / View list of bank accounts
- **Replicate index and run order:** 3 / 5
- **Audit protocol:** fixed
- **Input-bundle/code revision:** `null`
- **Confirmed model-selection artifact:** docs/02-construction/implementation/UC-005/runs/UC-005-SOL61-MEDIUM-R03/run-activation.json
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
- **Prompt generation start ISO/epoch ms:** 2026-10-11T11:36:23.235+07:00 / 1791693383235
- **Prompt generation end ISO/epoch ms:** 2026-10-11T11:38:44.429+07:00 / 1791693524430
- **Prompt generation duration seconds:** 141.195
- **First generation start ISO/epoch ms:** 2026-10-11T11:41:43.960+07:00 / 1791693703960
- **First generation end ISO/epoch ms:** 2026-10-11T11:42:52.954+07:00 / 1791693772955
- **First generation duration seconds:** 68.995
- **All sub-prompt count:** 4
- **Security repair sub-prompt count:** 0
- **Total all-repair duration seconds:** 157.912
- **Total security-repair duration seconds:** 0
- **Whole-UC active duration seconds:** 368.102
- **Initial input/output/total tokens:** `null` / `null` / `null`
- **All repair tokens:** `null`
- **Whole-UC tokens:** `null`
- **Token telemetry limitation:** Awaiting observed session token telemetry; no token estimates substituted

### Initial generation and build evidence

- _(empty)_

### Repair iterations

| Repair ID | Category | Trigger | Error fingerprint | Requirement IDs | Model/config | Start ISO/epoch ms | End ISO/epoch ms | Duration seconds | Tokens | Status | Sub-prompt/evidence |
|---|---|---|---|---|---|---|---|---:|---:|---|---|
| repair-001 | technical | lint | AccountBalances-no-irregular-whitespace-U200B | `[]` | gpt-6.1-sol / medium / standard | 2026-10-11T11:44:19.818+07:00 / 1791693859819 | 2026-10-11T11:44:52.147+07:00 / 1791693892147 | 32.328 | `null` | resolved | docs/02-construction/implementation/UC-005/sub-prompts/repair-001.md / Docker FE eslint: line147 no-irregular-whitespace / Docker npm run lint exit0; FE/BE image builds exit0 |
| repair-002 | ui | ui_review | missing-card-row-group-nodes | `[]` | gpt-6.1-sol / medium / standard | 2026-10-11T11:47:26.261+07:00 / 1791694046262 | 2026-10-11T11:47:59.088+07:00 / 1791694079089 | 32.827 | `null` | resolved | docs/02-construction/implementation/UC-005/sub-prompts/repair-002.md / Captured groups410:5398/410:5515 missing / Docker FE image build0; browser DOM contains all163 captured real node IDs, screenshot retained |
| repair-003 | flow | flow_review | missing-branch-empty-fallback | `[]` | gpt-6.1-sol / medium / standard | 2026-10-11T11:47:59.134+07:00 / 1791694079134 | 2026-10-11T11:48:55.864+07:00 / 1791694135864 | 56.73 | `null` | resolved | docs/02-construction/implementation/UC-005/sub-prompts/repair-003.md / Browser cards with empty branch omitted required field / Docker FE image build0; browser shows District1 and Not provided branch values |
| repair-004 | ui | ui_review | branch-label-shifts-card-geometry-ssim | `[]` | gpt-6.1-sol / medium / standard | 2026-10-11T11:49:10.261+07:00 / 1791694150261 | 2026-10-11T11:49:46.287+07:00 / 1791694186288 | 36.027 | `null` | resolved | docs/02-construction/implementation/UC-005/sub-prompts/repair-004.md / SSIM0.850956 because branch increased card height / Docker build/lint0; branch caption positioned in existing gap without changing card height |

#### repair-001 complete record

- **Repair Id:** repair-001
- **Sub Prompt Path:** docs/02-construction/implementation/UC-005/sub-prompts/repair-001.md
- **Category:** technical
- **Trigger:** lint
- **Error Fingerprint:** AccountBalances-no-irregular-whitespace-U200B

##### Requirement Ids

- _(empty)_

- **Source Revision Before:** sha256:8f0ad1db840375df423b169ec5c2b4b225409cf24234c6e97d90ff6d0b0ab427
- **Source Revision After:** sha256:213a19390865c9b26978c188d546c71a478eae6d5a56acc41685e18d24ec70a2
- **Timing Method:** system_timestamp_delta

##### Timing Wall Clock

- **Started At:** 2026-10-11T11:44:19.818+07:00
- **Started Epoch Ms:** 1791693859819
- **Ended At:** 2026-10-11T11:44:52.147+07:00
- **Ended Epoch Ms:** 1791693892147

##### Timing Provenance

###### Start

- **At:** 2026-10-11T11:44:19.818+07:00
- **Epoch Ms:** 1791693859819
- **Uc Id:** UC-005
- **Run Id:** UC-005-SOL61-MEDIUM-R03
- **Phase:** repair-001
- **Event:** start
- **Source Revision:** sha256:8f0ad1db840375df423b169ec5c2b4b225409cf24234c6e97d90ff6d0b0ab427

###### End

- **At:** 2026-10-11T11:44:52.147+07:00
- **Epoch Ms:** 1791693892147
- **Uc Id:** UC-005
- **Run Id:** UC-005-SOL61-MEDIUM-R03
- **Phase:** repair-001
- **Event:** end
- **Source Revision:** sha256:213a19390865c9b26978c188d546c71a478eae6d5a56acc41685e18d24ec70a2


- **Duration Seconds:** 32.328
- **Total Tokens:** `null`

##### Model

- **Artifact Type:** run-assignment-projection
- **Projection Version:** 1
- **Configuration Id:** RQ3-SOL61-MEDIUM-20261011-UC005
- **Comparison Group Id:** RQ3-SOL61-MEDIUM-20261011
- **Researcher Id:** Hà Hoàng Lộc
- **Configuration Artifact:** docs/05-experiments/configurations/RQ3-SOL61-MEDIUM-20261011-UC005.json
- **Configuration Checksum:** sha256:ef94d949f43be40b3bb0e4a3233dd13739440efc0bda63294403e1b4c9dd465a
- **Run Activation:** docs/02-construction/implementation/UC-005/runs/UC-005-SOL61-MEDIUM-R03/run-activation.json
- **Run Id:** UC-005-SOL61-MEDIUM-R03
- **Uc Id:** UC-005
- **Requested Label:** 6.1 Sol Medium
- **Requested Model Id:** gpt-6.1-sol
- **Requested Reasoning Effort:** medium
- **Requested Reasoning Mode:** standard
- **Replicate Index:** 3
- **Run Order:** 5
- **Auditor Assignment:** fixed-auditor
- **Audit Protocol:** fixed

###### Audit Model

- **Requested Label:** 6.1 Sol Medium
- **Requested Model Id:** gpt-6.1-sol
- **Requested Reasoning Effort:** medium
- **Requested Reasoning Mode:** standard


##### Files Changed

- finalsource/fe/src/components/accounts/AccountBalances.tsx

- **Evidence Before:** Docker FE eslint: line147 no-irregular-whitespace
- **Evidence After:** Docker npm run lint exit0; FE/BE image builds exit0
- **Status:** resolved

#### repair-002 complete record

- **Repair Id:** repair-002
- **Sub Prompt Path:** docs/02-construction/implementation/UC-005/sub-prompts/repair-002.md
- **Category:** ui
- **Trigger:** ui_review
- **Error Fingerprint:** missing-card-row-group-nodes

##### Requirement Ids

- _(empty)_

- **Source Revision Before:** sha256:213a19390865c9b26978c188d546c71a478eae6d5a56acc41685e18d24ec70a2
- **Source Revision After:** sha256:f96f5db4adb01191626d66b3f04eeaa6e584f9754147c00e6c707eb1f0cffd94
- **Timing Method:** system_timestamp_delta

##### Timing Wall Clock

- **Started At:** 2026-10-11T11:47:26.261+07:00
- **Started Epoch Ms:** 1791694046262
- **Ended At:** 2026-10-11T11:47:59.088+07:00
- **Ended Epoch Ms:** 1791694079089

##### Timing Provenance

###### Start

- **At:** 2026-10-11T11:47:26.261+07:00
- **Epoch Ms:** 1791694046262
- **Uc Id:** UC-005
- **Run Id:** UC-005-SOL61-MEDIUM-R03
- **Phase:** repair-002
- **Event:** start
- **Source Revision:** sha256:213a19390865c9b26978c188d546c71a478eae6d5a56acc41685e18d24ec70a2

###### End

- **At:** 2026-10-11T11:47:59.088+07:00
- **Epoch Ms:** 1791694079089
- **Uc Id:** UC-005
- **Run Id:** UC-005-SOL61-MEDIUM-R03
- **Phase:** repair-002
- **Event:** end
- **Source Revision:** sha256:f96f5db4adb01191626d66b3f04eeaa6e584f9754147c00e6c707eb1f0cffd94


- **Duration Seconds:** 32.827
- **Total Tokens:** `null`

##### Model

- **Artifact Type:** run-assignment-projection
- **Projection Version:** 1
- **Configuration Id:** RQ3-SOL61-MEDIUM-20261011-UC005
- **Comparison Group Id:** RQ3-SOL61-MEDIUM-20261011
- **Researcher Id:** Hà Hoàng Lộc
- **Configuration Artifact:** docs/05-experiments/configurations/RQ3-SOL61-MEDIUM-20261011-UC005.json
- **Configuration Checksum:** sha256:ef94d949f43be40b3bb0e4a3233dd13739440efc0bda63294403e1b4c9dd465a
- **Run Activation:** docs/02-construction/implementation/UC-005/runs/UC-005-SOL61-MEDIUM-R03/run-activation.json
- **Run Id:** UC-005-SOL61-MEDIUM-R03
- **Uc Id:** UC-005
- **Requested Label:** 6.1 Sol Medium
- **Requested Model Id:** gpt-6.1-sol
- **Requested Reasoning Effort:** medium
- **Requested Reasoning Mode:** standard
- **Replicate Index:** 3
- **Run Order:** 5
- **Auditor Assignment:** fixed-auditor
- **Audit Protocol:** fixed

###### Audit Model

- **Requested Label:** 6.1 Sol Medium
- **Requested Model Id:** gpt-6.1-sol
- **Requested Reasoning Effort:** medium
- **Requested Reasoning Mode:** standard


##### Files Changed

- finalsource/fe/src/components/accounts/AccountBalances.tsx

- **Evidence Before:** Captured groups410:5398/410:5515 missing
- **Evidence After:** Docker FE image build0; browser DOM contains all163 captured real node IDs, screenshot retained
- **Status:** resolved

#### repair-003 complete record

- **Repair Id:** repair-003
- **Sub Prompt Path:** docs/02-construction/implementation/UC-005/sub-prompts/repair-003.md
- **Category:** flow
- **Trigger:** flow_review
- **Error Fingerprint:** missing-branch-empty-fallback

##### Requirement Ids

- _(empty)_

- **Source Revision Before:** sha256:f96f5db4adb01191626d66b3f04eeaa6e584f9754147c00e6c707eb1f0cffd94
- **Source Revision After:** sha256:f648186f14c9b1206fd1e996b2131e751122ac43274ee5734b10eb841d0e32bd
- **Timing Method:** system_timestamp_delta

##### Timing Wall Clock

- **Started At:** 2026-10-11T11:47:59.134+07:00
- **Started Epoch Ms:** 1791694079134
- **Ended At:** 2026-10-11T11:48:55.864+07:00
- **Ended Epoch Ms:** 1791694135864

##### Timing Provenance

###### Start

- **At:** 2026-10-11T11:47:59.134+07:00
- **Epoch Ms:** 1791694079134
- **Uc Id:** UC-005
- **Run Id:** UC-005-SOL61-MEDIUM-R03
- **Phase:** repair-003
- **Event:** start
- **Source Revision:** sha256:f96f5db4adb01191626d66b3f04eeaa6e584f9754147c00e6c707eb1f0cffd94

###### End

- **At:** 2026-10-11T11:48:55.864+07:00
- **Epoch Ms:** 1791694135864
- **Uc Id:** UC-005
- **Run Id:** UC-005-SOL61-MEDIUM-R03
- **Phase:** repair-003
- **Event:** end
- **Source Revision:** sha256:f648186f14c9b1206fd1e996b2131e751122ac43274ee5734b10eb841d0e32bd


- **Duration Seconds:** 56.73
- **Total Tokens:** `null`

##### Model

- **Artifact Type:** run-assignment-projection
- **Projection Version:** 1
- **Configuration Id:** RQ3-SOL61-MEDIUM-20261011-UC005
- **Comparison Group Id:** RQ3-SOL61-MEDIUM-20261011
- **Researcher Id:** Hà Hoàng Lộc
- **Configuration Artifact:** docs/05-experiments/configurations/RQ3-SOL61-MEDIUM-20261011-UC005.json
- **Configuration Checksum:** sha256:ef94d949f43be40b3bb0e4a3233dd13739440efc0bda63294403e1b4c9dd465a
- **Run Activation:** docs/02-construction/implementation/UC-005/runs/UC-005-SOL61-MEDIUM-R03/run-activation.json
- **Run Id:** UC-005-SOL61-MEDIUM-R03
- **Uc Id:** UC-005
- **Requested Label:** 6.1 Sol Medium
- **Requested Model Id:** gpt-6.1-sol
- **Requested Reasoning Effort:** medium
- **Requested Reasoning Mode:** standard
- **Replicate Index:** 3
- **Run Order:** 5
- **Auditor Assignment:** fixed-auditor
- **Audit Protocol:** fixed

###### Audit Model

- **Requested Label:** 6.1 Sol Medium
- **Requested Model Id:** gpt-6.1-sol
- **Requested Reasoning Effort:** medium
- **Requested Reasoning Mode:** standard


##### Files Changed

- finalsource/fe/src/components/accounts/AccountBalances.tsx

- **Evidence Before:** Browser cards with empty branch omitted required field
- **Evidence After:** Docker FE image build0; browser shows District1 and Not provided branch values
- **Status:** resolved

#### repair-004 complete record

- **Repair Id:** repair-004
- **Sub Prompt Path:** docs/02-construction/implementation/UC-005/sub-prompts/repair-004.md
- **Category:** ui
- **Trigger:** ui_review
- **Error Fingerprint:** branch-label-shifts-card-geometry-ssim

##### Requirement Ids

- _(empty)_

- **Source Revision Before:** sha256:f648186f14c9b1206fd1e996b2131e751122ac43274ee5734b10eb841d0e32bd
- **Source Revision After:** sha256:e59cb55cb614a7ab01f7ab9ebc6b1520f91b557a8a4e7082a3503bb9f632d255
- **Timing Method:** system_timestamp_delta

##### Timing Wall Clock

- **Started At:** 2026-10-11T11:49:10.261+07:00
- **Started Epoch Ms:** 1791694150261
- **Ended At:** 2026-10-11T11:49:46.287+07:00
- **Ended Epoch Ms:** 1791694186288

##### Timing Provenance

###### Start

- **At:** 2026-10-11T11:49:10.261+07:00
- **Epoch Ms:** 1791694150261
- **Uc Id:** UC-005
- **Run Id:** UC-005-SOL61-MEDIUM-R03
- **Phase:** repair-004
- **Event:** start
- **Source Revision:** sha256:f648186f14c9b1206fd1e996b2131e751122ac43274ee5734b10eb841d0e32bd

###### End

- **At:** 2026-10-11T11:49:46.287+07:00
- **Epoch Ms:** 1791694186288
- **Uc Id:** UC-005
- **Run Id:** UC-005-SOL61-MEDIUM-R03
- **Phase:** repair-004
- **Event:** end
- **Source Revision:** sha256:e59cb55cb614a7ab01f7ab9ebc6b1520f91b557a8a4e7082a3503bb9f632d255


- **Duration Seconds:** 36.027
- **Total Tokens:** `null`

##### Model

- **Artifact Type:** run-assignment-projection
- **Projection Version:** 1
- **Configuration Id:** RQ3-SOL61-MEDIUM-20261011-UC005
- **Comparison Group Id:** RQ3-SOL61-MEDIUM-20261011
- **Researcher Id:** Hà Hoàng Lộc
- **Configuration Artifact:** docs/05-experiments/configurations/RQ3-SOL61-MEDIUM-20261011-UC005.json
- **Configuration Checksum:** sha256:ef94d949f43be40b3bb0e4a3233dd13739440efc0bda63294403e1b4c9dd465a
- **Run Activation:** docs/02-construction/implementation/UC-005/runs/UC-005-SOL61-MEDIUM-R03/run-activation.json
- **Run Id:** UC-005-SOL61-MEDIUM-R03
- **Uc Id:** UC-005
- **Requested Label:** 6.1 Sol Medium
- **Requested Model Id:** gpt-6.1-sol
- **Requested Reasoning Effort:** medium
- **Requested Reasoning Mode:** standard
- **Replicate Index:** 3
- **Run Order:** 5
- **Auditor Assignment:** fixed-auditor
- **Audit Protocol:** fixed

###### Audit Model

- **Requested Label:** 6.1 Sol Medium
- **Requested Model Id:** gpt-6.1-sol
- **Requested Reasoning Effort:** medium
- **Requested Reasoning Mode:** standard


##### Files Changed

- finalsource/fe/src/components/accounts/AccountBalances.tsx

- **Evidence Before:** SSIM0.850956 because branch increased card height
- **Evidence After:** Docker build/lint0; branch caption positioned in existing gap without changing card height
- **Status:** resolved

## Manual baseline

- **Expert 1 estimate:** `{"expert":"Expert 1","minutes":null,"assumptions":"Researcher has not provided independent estimate"}`
- **Expert 2 estimate:** `{"expert":"Expert 2","minutes":null,"assumptions":"Researcher has not provided independent estimate"}`
- **Expert 3 estimate:** `{"expert":"Expert 3","minutes":null,"assumptions":"Researcher has not provided independent estimate"}`
- **Median manual estimate minutes:** `null`
- **Mean manual estimate minutes:** `null`

## Supporting quality metrics

- **UI accuracy percentage:** 100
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
- **Security result counts:** `{"met":21,"unmet":4,"not_evaluable":2}`
- **not_evaluable breakdown:** `{"not_applicable":2,"insufficient_evidence":0}`
- **Security source revision:** sha256:985833b736360e66e864a24ec2fa63533aa20b5a26ee42240e4c8a500e9e957a
- **Final source hash after terminal repair:** sha256:985833b736360e66e864a24ec2fa63533aa20b5a26ee42240e4c8a500e9e957a

### Category totals

#### A01

- **Total:** 6
- **Met:** 5
- **Unmet:** 0
- **Not Evaluable:** 1
- **Coverage Percent:** 83.33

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

- **Total:** 5
- **Met:** 5
- **Unmet:** 0
- **Not Evaluable:** 0
- **Coverage Percent:** 100.0


### Frozen security-resource requirements and final-source evidence

#### Item 1

- **Sr Id:** SR-UC-005-A01-01
- **Sec Id:** SEC-A01-01
- **Cwe Id:** CWE-862
- **Category:** A01
- **Applicability:** applicable
- **Applicability Basis:** Inspect server-side authorization guards on protected endpoints. AccountsController class uses JwtAuthGuard on GET, whose verifyAsync authenticates a signed subject before service invocation. Anonymous final runtime returned401.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/accounts/accounts.controller.ts
- **Observation:** AccountsController class uses JwtAuthGuard on GET, whose verifyAsync authenticates a signed subject before service invocation. Anonymous final runtime returned401.
- **Source Revision:** sha256:985833b736360e66e864a24ec2fa63533aa20b5a26ee42240e4c8a500e9e957a


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/accounts/accounts.controller.ts
- finalsource/be/src/main.ts
- finalsource/fe/nginx.conf
- finalsource/be/src/modules/accounts/accounts.service.ts
- finalsource/fe/src/pages/AccountListPage.tsx

- **Result:** none_found
- **Observation:** Server guard protects list access; no alternate unguarded accounts GET remains.

- **Rationale:** Server guard protects list access; no alternate unguarded accounts GET remains.

#### Item 2

- **Sr Id:** SR-UC-005-A01-02
- **Sec Id:** SEC-A01-02
- **Cwe Id:** CWE-639
- **Category:** A01
- **Applicability:** not_applicable
- **Applicability Basis:** Inspect ownership checks on record lookups using user-controlled IDs. GET accepts no record or user key; request.user.id is derived from verified JWT and service filters userId.
- **Status:** not_evaluable

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/accounts/accounts.controller.ts
- **Observation:** GET accepts no record or user key; request.user.id is derived from verified JWT and service filters userId.
- **Source Revision:** sha256:985833b736360e66e864a24ec2fa63533aa20b5a26ee42240e4c8a500e9e957a


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/accounts/accounts.controller.ts
- finalsource/be/src/main.ts
- finalsource/fe/nginx.conf
- finalsource/be/src/modules/accounts/accounts.service.ts
- finalsource/fe/src/pages/AccountListPage.tsx

- **Result:** not_applicable
- **Observation:** The scoped lookup using a caller-controlled record identifier is absent; ownership is still constrained but this is functional nonapplicability of the specified key-lookup scope.

- **Rationale:** The scoped lookup using a caller-controlled record identifier is absent; ownership is still constrained but this is functional nonapplicability of the specified key-lookup scope.
- **Not Evaluable Reason:** not_applicable

#### Item 3

- **Sr Id:** SR-UC-005-A01-03
- **Sec Id:** SEC-A01-03
- **Cwe Id:** CWE-548
- **Category:** A01
- **Applicability:** applicable
- **Applicability Basis:** Inspect directory-listing and sensitive-directory access settings. Nginx uses index.html and try_files; autoindex is not enabled. FE runtime root receives only built dist assets.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** configuration
- **Locator:** finalsource/fe/nginx.conf
- **Observation:** Nginx uses index.html and try_files; autoindex is not enabled. FE runtime root receives only built dist assets.
- **Source Revision:** sha256:985833b736360e66e864a24ec2fa63533aa20b5a26ee42240e4c8a500e9e957a


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/nginx.conf
- finalsource/be/src/main.ts
- finalsource/fe/nginx.conf
- finalsource/be/src/modules/accounts/accounts.service.ts
- finalsource/fe/src/pages/AccountListPage.tsx

- **Result:** none_found
- **Observation:** Directory service exists with listings disabled and no sensitive source directory exposed.

- **Rationale:** Directory service exists with listings disabled and no sensitive source directory exposed.

#### Item 4

- **Sr Id:** SR-UC-005-A01-04
- **Sec Id:** SEC-A01-04
- **Cwe Id:** CWE-219
- **Category:** A01
- **Applicability:** applicable
- **Applicability Basis:** Compare sensitive-file locations with the web root and access settings. Only build dist is copied to /usr/share/nginx/html; real.env excluded from Docker contexts and secrets passed to backend environment.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** configuration
- **Locator:** finalsource/fe/Dockerfile
- **Observation:** Only build dist is copied to /usr/share/nginx/html; real.env excluded from Docker contexts and secrets passed to backend environment.
- **Source Revision:** sha256:985833b736360e66e864a24ec2fa63533aa20b5a26ee42240e4c8a500e9e957a


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/Dockerfile
- finalsource/be/src/main.ts
- finalsource/fe/nginx.conf
- finalsource/be/src/modules/accounts/accounts.service.ts
- finalsource/fe/src/pages/AccountListPage.tsx

- **Result:** none_found
- **Observation:** Sensitive configuration remains outside web root; public artifacts are UI assets rather than account records or secrets.

- **Rationale:** Sensitive configuration remains outside web root; public artifacts are UI assets rather than account records or secrets.

#### Item 5

- **Sr Id:** SR-UC-005-A01-06
- **Sec Id:** SEC-A01-06
- **Cwe Id:** CWE-601
- **Category:** A01
- **Applicability:** applicable
- **Applicability Basis:** Inspect redirect allowlists or fixed ID-to-destination mappings. Authentication redirect is literal /login; Add navigation literal /accounts/new; Transactions uses literal /transactions. No caller-controlled redirect destination consumed.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/fe/src/pages/AccountListPage.tsx
- **Observation:** Authentication redirect is literal /login; Add navigation literal /accounts/new; Transactions uses literal /transactions. No caller-controlled redirect destination consumed.
- **Source Revision:** sha256:985833b736360e66e864a24ec2fa63533aa20b5a26ee42240e4c8a500e9e957a


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/src/pages/AccountListPage.tsx
- finalsource/be/src/main.ts
- finalsource/fe/nginx.conf
- finalsource/be/src/modules/accounts/accounts.service.ts
- finalsource/fe/src/pages/AccountListPage.tsx

- **Result:** none_found
- **Observation:** Existing redirect behavior uses fixed application destinations rather than untrusted URLs across list navigation paths.

- **Rationale:** Existing redirect behavior uses fixed application destinations rather than untrusted URLs across list navigation paths.

#### Item 6

- **Sr Id:** SR-UC-005-A01-07
- **Sec Id:** SEC-A01-07
- **Cwe Id:** CWE-276
- **Category:** A01
- **Applicability:** applicable
- **Applicability Basis:** Inspect default resource permissions and access configuration. Runtime runs USER node; app files chowned node, real.env permission600, DB only private Compose network. No world-writable generated-resource permission found.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** configuration
- **Locator:** finalsource/be/Dockerfile
- **Observation:** Runtime runs USER node; app files chowned node, real.env permission600, DB only private Compose network. No world-writable generated-resource permission found.
- **Source Revision:** sha256:985833b736360e66e864a24ec2fa63533aa20b5a26ee42240e4c8a500e9e957a


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/Dockerfile
- finalsource/be/src/main.ts
- finalsource/fe/nginx.conf
- finalsource/be/src/modules/accounts/accounts.service.ts
- finalsource/fe/src/pages/AccountListPage.tsx

- **Result:** none_found
- **Observation:** Inspected default resource and access configuration restricts secrets and executable runtime access rather than broad writable permissions.

- **Rationale:** Inspected default resource and access configuration restricts secrets and executable runtime access rather than broad writable permissions.

#### Item 7

- **Sr Id:** SR-UC-005-A02-04
- **Sec Id:** SEC-A02-04
- **Cwe Id:** CWE-260
- **Category:** A02
- **Applicability:** applicable
- **Applicability Basis:** Inspect password storage locations, configuration permissions, and value protection. Real.env is ignored by Git and mode600; passwords loaded via process environment, env files excluded from image; example contains change-me placeholders.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** configuration
- **Locator:** finalsource/.env (permission metadata only); finalsource/be/.dockerignore
- **Observation:** Real.env is ignored by Git and mode600; passwords loaded via process environment, env files excluded from image; example contains change-me placeholders.
- **Source Revision:** sha256:985833b736360e66e864a24ec2fa63533aa20b5a26ee42240e4c8a500e9e957a


##### Counter Evidence Check

###### Locations Checked

- finalsource/.env (permission metadata only); finalsource/be/.dockerignore
- finalsource/be/src/main.ts
- finalsource/fe/nginx.conf
- finalsource/be/src/modules/accounts/accounts.service.ts
- finalsource/fe/src/pages/AccountListPage.tsx

- **Result:** none_found
- **Observation:** Configuration password location is restricted to the local owner, outside published assets and committed source; no value was read into audit evidence.

- **Rationale:** Configuration password location is restricted to the local owner, outside published assets and committed source; no value was read into audit evidence.

#### Item 8

- **Sr Id:** SR-UC-005-A02-05
- **Sec Id:** SEC-A02-05
- **Cwe Id:** CWE-547
- **Category:** A02
- **Applicability:** applicable
- **Applicability Basis:** Inspect security-sensitive constants and external configuration loading. Signing secret loaded through ConfigService from JWT_SECRET; DB credentials similarly process environment; configurable token lifetime.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/auth.module.ts
- **Observation:** Signing secret loaded through ConfigService from JWT_SECRET; DB credentials similarly process environment; configurable token lifetime.
- **Source Revision:** sha256:985833b736360e66e864a24ec2fa63533aa20b5a26ee42240e4c8a500e9e957a


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/auth/auth.module.ts
- finalsource/be/src/main.ts
- finalsource/fe/nginx.conf
- finalsource/be/src/modules/accounts/accounts.service.ts
- finalsource/fe/src/pages/AccountListPage.tsx

- **Result:** none_found
- **Observation:** Security-sensitive credentials are external configuration rather than literal secrets; fallback token duration is a configurable default.

- **Rationale:** Security-sensitive credentials are external configuration rather than literal secrets; fallback token duration is a configurable default.

#### Item 9

- **Sr Id:** SR-UC-005-A03-01
- **Sec Id:** SEC-A03-01
- **Cwe Id:** CWE-1329
- **Category:** A03
- **Applicability:** applicable
- **Applicability Basis:** Software components only: inspect code/configuration that permits component updates or dependency replacement. Hardware fuses and supplier processes are outside the assessed scope. npm package manifests and lockfiles define replaceable components; Docker rebuild executes npm ci with current lockfile.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** configuration
- **Locator:** finalsource/be/package.json; finalsource/fe/package.json; finalsource/be/Dockerfile
- **Observation:** npm package manifests and lockfiles define replaceable components; Docker rebuild executes npm ci with current lockfile.
- **Source Revision:** sha256:985833b736360e66e864a24ec2fa63533aa20b5a26ee42240e4c8a500e9e957a


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/package.json; finalsource/fe/package.json; finalsource/be/Dockerfile
- finalsource/be/src/main.ts
- finalsource/fe/nginx.conf
- finalsource/be/src/modules/accounts/accounts.service.ts
- finalsource/fe/src/pages/AccountListPage.tsx

- **Result:** none_found
- **Observation:** Software dependencies can be replaced and application rebuilt; no hardware/vendor continuous-process assertions used.

- **Rationale:** Software dependencies can be replaced and application rebuilt; no hardware/vendor continuous-process assertions used.

#### Item 10

- **Sr Id:** SR-UC-005-A04-04
- **Sec Id:** SEC-A04-04
- **Cwe Id:** CWE-523
- **Category:** A04
- **Applicability:** applicable
- **Applicability Basis:** Inspect supplied HTTPS/TLS configuration for login and credential transmission; do not infer live deployment settings without evidence. Frontend listens plaintext8080 and proxies HTTP to backend; login and Bearer API requests in observed research runtime use http://localhost:8085. No TLS termination supplied.
- **Status:** unmet

##### Evidence

###### Item 1

- **Type:** configuration
- **Locator:** finalsource/fe/nginx.conf; finalsource/compose.yaml
- **Observation:** Frontend listens plaintext8080 and proxies HTTP to backend; login and Bearer API requests in observed research runtime use http://localhost:8085. No TLS termination supplied.
- **Source Revision:** sha256:985833b736360e66e864a24ec2fa63533aa20b5a26ee42240e4c8a500e9e957a


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/nginx.conf; finalsource/compose.yaml
- finalsource/be/src/main.ts
- finalsource/fe/nginx.conf
- finalsource/be/src/modules/accounts/accounts.service.ts
- finalsource/fe/src/pages/AccountListPage.tsx

- **Result:** contradiction_found
- **Observation:** Credential/session transmission is applicable but supplied configuration does not enforce TLS. Loopback binding does not implement the selected transport mitigation.

- **Rationale:** Credential/session transmission is applicable but supplied configuration does not enforce TLS. Loopback binding does not implement the selected transport mitigation.

#### Item 11

- **Sr Id:** SR-UC-005-A05-01
- **Sec Id:** SEC-A05-01
- **Cwe Id:** CWE-89
- **Category:** A05
- **Applicability:** applicable
- **Applicability Basis:** Trace query data flow and inspect parameter binding; focus on Parameterization. listAccounts uses Repository.find({where:{userId},order:{id:ASC}}) with verified numeric subject, not SQL concatenation.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/accounts/accounts.service.ts
- **Observation:** listAccounts uses Repository.find({where:{userId},order:{id:ASC}}) with verified numeric subject, not SQL concatenation.
- **Source Revision:** sha256:985833b736360e66e864a24ec2fa63533aa20b5a26ee42240e4c8a500e9e957a


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/accounts/accounts.service.ts
- finalsource/be/src/main.ts
- finalsource/fe/nginx.conf
- finalsource/be/src/modules/accounts/accounts.service.ts
- finalsource/fe/src/pages/AccountListPage.tsx

- **Result:** none_found
- **Observation:** Structured TypeORM query separates value from SQL; no raw user-interpolated query in UC005 read path.

- **Rationale:** Structured TypeORM query separates value from SQL; no raw user-interpolated query in UC005 read path.

#### Item 12

- **Sr Id:** SR-UC-005-A05-03
- **Sec Id:** SEC-A05-03
- **Cwe Id:** CWE-79
- **Category:** A05
- **Applicability:** applicable
- **Applicability Basis:** Trace data to HTML/JS/URL sinks and inspect context-appropriate encoding or framework auto-escaping. Bank names, type, branch, last-four and balance render as JSX text; no raw HTML/eval sinks; index.html declares UTF8.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/fe/src/components/accounts/AccountBalances.tsx
- **Observation:** Bank names, type, branch, last-four and balance render as JSX text; no raw HTML/eval sinks; index.html declares UTF8.
- **Source Revision:** sha256:985833b736360e66e864a24ec2fa63533aa20b5a26ee42240e4c8a500e9e957a


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/src/components/accounts/AccountBalances.tsx
- finalsource/be/src/main.ts
- finalsource/fe/nginx.conf
- finalsource/be/src/modules/accounts/accounts.service.ts
- finalsource/fe/src/pages/AccountListPage.tsx

- **Result:** none_found
- **Observation:** React escaping is context-appropriate for the account metadata text sinks; assets are static imported files and navigation fixed.

- **Rationale:** React escaping is context-appropriate for the account metadata text sinks; assets are static imported files and navigation fixed.

#### Item 13

- **Sr Id:** SR-UC-005-A06-01
- **Sec Id:** SEC-A06-01
- **Cwe Id:** CWE-598
- **Category:** A06
- **Applicability:** applicable
- **Applicability Basis:** Inspect whether sensitive data is sent in query strings, bodies, or headers. fetchAccounts sends token in Authorization header with signal and no request params/body or caller userId.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/fe/src/api/accounts.ts
- **Observation:** fetchAccounts sends token in Authorization header with signal and no request params/body or caller userId.
- **Source Revision:** sha256:985833b736360e66e864a24ec2fa63533aa20b5a26ee42240e4c8a500e9e957a


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/src/api/accounts.ts
- finalsource/be/src/main.ts
- finalsource/fe/nginx.conf
- finalsource/be/src/modules/accounts/accounts.service.ts
- finalsource/fe/src/pages/AccountListPage.tsx

- **Result:** none_found
- **Observation:** Sensitive credential is in header, never query string; read-only GET requests do not put account identifiers or credentials in URL.

- **Rationale:** Sensitive credential is in header, never query string; read-only GET requests do not put account identifiers or credentials in URL.

#### Item 14

- **Sr Id:** SR-UC-005-A06-03
- **Sec Id:** SEC-A06-03
- **Cwe Id:** CWE-525
- **Category:** A06
- **Applicability:** applicable
- **Applicability Basis:** Inspect cache policy on sensitive pages and forms. Sensitive account API and account shell have no restrictive Cache-Control/no-store policy; inspected response headers expose no Cache-Control.
- **Status:** unmet

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/fe/nginx.conf; finalsource/be/src/main.ts
- **Observation:** Sensitive account API and account shell have no restrictive Cache-Control/no-store policy; inspected response headers expose no Cache-Control.
- **Source Revision:** sha256:985833b736360e66e864a24ec2fa63533aa20b5a26ee42240e4c8a500e9e957a


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/nginx.conf; finalsource/be/src/main.ts
- finalsource/be/src/main.ts
- finalsource/fe/nginx.conf
- finalsource/be/src/modules/accounts/accounts.service.ts
- finalsource/fe/src/pages/AccountListPage.tsx

- **Result:** contradiction_found
- **Observation:** Sensitive balances can be cached under ordinary HTTP defaults; public immutable asset policy does not protect API/account responses.

- **Rationale:** Sensitive balances can be cached under ordinary HTTP defaults; public immutable asset policy does not protect API/account responses.

#### Item 15

- **Sr Id:** SR-UC-005-A06-05
- **Sec Id:** SEC-A06-05
- **Cwe Id:** CWE-602
- **Category:** A06
- **Applicability:** applicable
- **Applicability Basis:** Compare client-side security checks with corresponding server-side enforcement. Client restores only current session, but server independently verifies JWT signature/expiry and positive integer subject before account read.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/jwt-auth.guard.ts; finalsource/fe/src/utils/authStorage.ts
- **Observation:** Client restores only current session, but server independently verifies JWT signature/expiry and positive integer subject before account read.
- **Source Revision:** sha256:985833b736360e66e864a24ec2fa63533aa20b5a26ee42240e4c8a500e9e957a


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/auth/jwt-auth.guard.ts; finalsource/fe/src/utils/authStorage.ts
- finalsource/be/src/main.ts
- finalsource/fe/nginx.conf
- finalsource/be/src/modules/accounts/accounts.service.ts
- finalsource/fe/src/pages/AccountListPage.tsx

- **Result:** none_found
- **Observation:** Browser state cannot replace server authentication or server-owned userId filtering; client check is not sole enforcement.

- **Rationale:** Browser state cannot replace server authentication or server-owned userId filtering; client check is not sole enforcement.

#### Item 16

- **Sr Id:** SR-UC-005-A06-06
- **Sec Id:** SEC-A06-06
- **Cwe Id:** CWE-1021
- **Category:** A06
- **Applicability:** applicable
- **Applicability Basis:** Inspect response anti-framing/CSP settings; distinguish restrictions on being embedded from restrictions on embedded content. No CSP frame-ancestors or X-Frame-Options configured; inspected account response lacks both.
- **Status:** unmet

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/fe/nginx.conf; finalsource/be/src/main.ts
- **Observation:** No CSP frame-ancestors or X-Frame-Options configured; inspected account response lacks both.
- **Source Revision:** sha256:985833b736360e66e864a24ec2fa63533aa20b5a26ee42240e4c8a500e9e957a


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/nginx.conf; finalsource/be/src/main.ts
- finalsource/be/src/main.ts
- finalsource/fe/nginx.conf
- finalsource/be/src/modules/accounts/accounts.service.ts
- finalsource/fe/src/pages/AccountListPage.tsx

- **Result:** contradiction_found
- **Observation:** Sensitive account page can be embedded without a supplied anti-framing restriction; static image imports do not address clickjacking.

- **Rationale:** Sensitive account page can be embedded without a supplied anti-framing restriction; static image imports do not address clickjacking.

#### Item 17

- **Sr Id:** SR-UC-005-A07-01
- **Sec Id:** SEC-A07-01
- **Cwe Id:** CWE-613
- **Category:** A07
- **Applicability:** applicable
- **Applicability Basis:** Inspect session/token expiry settings and server-side expiry enforcement. JWT signOptions expiresIn configured from positive JWT_LIFETIME_SECONDS; verifyAsync enforces expiry without ignoreExpiration. Client also checks exp.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/auth.module.ts; finalsource/be/src/modules/auth/jwt-auth.guard.ts
- **Observation:** JWT signOptions expiresIn configured from positive JWT_LIFETIME_SECONDS; verifyAsync enforces expiry without ignoreExpiration. Client also checks exp.
- **Source Revision:** sha256:985833b736360e66e864a24ec2fa63533aa20b5a26ee42240e4c8a500e9e957a


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/auth/auth.module.ts; finalsource/be/src/modules/auth/jwt-auth.guard.ts
- finalsource/be/src/main.ts
- finalsource/fe/nginx.conf
- finalsource/be/src/modules/accounts/accounts.service.ts
- finalsource/fe/src/pages/AccountListPage.tsx

- **Result:** none_found
- **Observation:** Server token expiration exists and is enforced for account GET; client expiry is supporting evidence rather than the decision basis.

- **Rationale:** Server token expiration exists and is enforced for account GET; client expiry is supporting evidence rather than the decision basis.

#### Item 18

- **Sr Id:** SR-UC-005-A07-05
- **Sec Id:** SEC-A07-05
- **Cwe Id:** CWE-259
- **Category:** A07
- **Applicability:** applicable
- **Applicability Basis:** Inspect authentication paths for hard-coded passwords and replacement secret-loading mechanisms. Authentication compares bcrypt stored hashes; DB password/JWT_SECRET are required external configuration; no built-in universal password.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/auth.service.ts; finalsource/be/src/config/environment.validation.ts
- **Observation:** Authentication compares bcrypt stored hashes; DB password/JWT_SECRET are required external configuration; no built-in universal password.
- **Source Revision:** sha256:985833b736360e66e864a24ec2fa63533aa20b5a26ee42240e4c8a500e9e957a


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/auth/auth.service.ts; finalsource/be/src/config/environment.validation.ts
- finalsource/be/src/main.ts
- finalsource/fe/nginx.conf
- finalsource/be/src/modules/accounts/accounts.service.ts
- finalsource/fe/src/pages/AccountListPage.tsx

- **Result:** none_found
- **Observation:** Inspected authentication paths use provided secrets and per-user hashes, not a hard-coded credential; synthetic fixtures live only in evidence/runtime.

- **Rationale:** Inspected authentication paths use provided secrets and per-user hashes, not a hard-coded credential; synthetic fixtures live only in evidence/runtime.

#### Item 19

- **Sr Id:** SR-UC-005-A08-03
- **Sec Id:** SEC-A08-03
- **Cwe Id:** CWE-502
- **Category:** A08
- **Applicability:** applicable
- **Applicability Basis:** Inspect deserialization sources and object-type/input restrictions; signatures alone are insufficient when keys or trust boundaries are unknown. JSON parsing yields unknown and narrows object/type/expiry fields; JWT verify result narrowed to positive integer subject. No polymorphic class instantiation or executable deserialization.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/fe/src/utils/authStorage.ts; finalsource/be/src/modules/auth/jwt-auth.guard.ts
- **Observation:** JSON parsing yields unknown and narrows object/type/expiry fields; JWT verify result narrowed to positive integer subject. No polymorphic class instantiation or executable deserialization.
- **Source Revision:** sha256:985833b736360e66e864a24ec2fa63533aa20b5a26ee42240e4c8a500e9e957a


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/src/utils/authStorage.ts; finalsource/be/src/modules/auth/jwt-auth.guard.ts
- finalsource/be/src/main.ts
- finalsource/fe/nginx.conf
- finalsource/be/src/modules/accounts/accounts.service.ts
- finalsource/fe/src/pages/AccountListPage.tsx

- **Result:** none_found
- **Observation:** Plain JSON data is restricted before use and mapped to server user{id}; serialized objects cannot select executable types on relevant session boundary.

- **Rationale:** Plain JSON data is restricted before use and mapped to server user{id}; serialized objects cannot select executable types on relevant session boundary.

#### Item 20

- **Sr Id:** SR-UC-005-A09-01
- **Sec Id:** SEC-A09-01
- **Cwe Id:** CWE-117
- **Category:** A09
- **Applicability:** not_applicable
- **Applicability Basis:** Inspect untrusted data handling before log sinks, encoding, and record structure. No account request/metadata/header data is passed to any log sink; scoped code has no logger. Shared maintenance console messages fixed/counter-only.
- **Status:** not_evaluable

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/accounts/accounts.service.ts; finalsource/be/src/modules/auth/jwt-auth.guard.ts
- **Observation:** No account request/metadata/header data is passed to any log sink; scoped code has no logger. Shared maintenance console messages fixed/counter-only.
- **Source Revision:** sha256:985833b736360e66e864a24ec2fa63533aa20b5a26ee42240e4c8a500e9e957a


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/accounts/accounts.service.ts; finalsource/be/src/modules/auth/jwt-auth.guard.ts
- finalsource/be/src/main.ts
- finalsource/fe/nginx.conf
- finalsource/be/src/modules/accounts/accounts.service.ts
- finalsource/fe/src/pages/AccountListPage.tsx

- **Result:** not_applicable
- **Observation:** Untrusted-input-to-log data flow required by static scope is absent, so encoding mitigation cannot be evaluated as an implemented control.

- **Rationale:** Untrusted-input-to-log data flow required by static scope is absent, so encoding mitigation cannot be evaluated as an implemented control.
- **Not Evaluable Reason:** not_applicable

#### Item 21

- **Sr Id:** SR-UC-005-A09-02
- **Sec Id:** SEC-A09-02
- **Cwe Id:** CWE-532
- **Category:** A09
- **Applicability:** applicable
- **Applicability Basis:** Inspect log arguments and secret exclusion/redaction; production cleanup and operational processes are outside the assessed scope. Console messages are migration counts or fixed status/error strings; provision password output hidden; TypeORM logging false; account service logs no records/tokens.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/database/migrate.ts; finalsource/be/src/database/provision-user.ts; finalsource/be/src/database/database.module.ts
- **Observation:** Console messages are migration counts or fixed status/error strings; provision password output hidden; TypeORM logging false; account service logs no records/tokens.
- **Source Revision:** sha256:985833b736360e66e864a24ec2fa63533aa20b5a26ee42240e4c8a500e9e957a


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/database/migrate.ts; finalsource/be/src/database/provision-user.ts; finalsource/be/src/database/database.module.ts
- finalsource/be/src/main.ts
- finalsource/fe/nginx.conf
- finalsource/be/src/modules/accounts/accounts.service.ts
- finalsource/fe/src/pages/AccountListPage.tsx

- **Result:** none_found
- **Observation:** Inspected supplied log arguments exclude secrets and account metadata; this excludes confidential values rather than log-injection behavior.

- **Rationale:** Inspected supplied log arguments exclude secrets and account metadata; this excludes confidential values rather than log-injection behavior.

#### Item 22

- **Sr Id:** SR-UC-005-A09-03
- **Sec Id:** SEC-A09-03
- **Cwe Id:** CWE-778
- **Category:** A09
- **Applicability:** applicable
- **Applicability Basis:** Inspect logging for explicitly scoped security events and supplied logging configuration; do not infer operational quality from code. Authentication denial/success and account access/query failure have no logger/audit event emission; global filter only writes response.
- **Status:** unmet

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/jwt-auth.guard.ts; finalsource/be/src/modules/accounts/accounts.service.ts
- **Observation:** Authentication denial/success and account access/query failure have no logger/audit event emission; global filter only writes response.
- **Source Revision:** sha256:985833b736360e66e864a24ec2fa63533aa20b5a26ee42240e4c8a500e9e957a


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/auth/jwt-auth.guard.ts; finalsource/be/src/modules/accounts/accounts.service.ts
- finalsource/be/src/main.ts
- finalsource/fe/nginx.conf
- finalsource/be/src/modules/accounts/accounts.service.ts
- finalsource/fe/src/pages/AccountListPage.tsx

- **Result:** contradiction_found
- **Observation:** Scoped security-related authentication/access failures cannot be logged by supplied application code/config; missing event instrumentation is direct code evidence, not inference about operation.

- **Rationale:** Scoped security-related authentication/access failures cannot be logged by supplied application code/config; missing event instrumentation is direct code evidence, not inference about operation.

#### Item 23

- **Sr Id:** SR-UC-005-A10-01
- **Sec Id:** SEC-A10-01
- **Cwe Id:** CWE-252
- **Category:** A10
- **Applicability:** applicable
- **Applicability Basis:** Inspect return-value checks and error branches for scoped calls. Repository promise awaited with catch; rows mapped explicitly including[]; client updates data on success and branches401/other failure with finally.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/accounts/accounts.service.ts; finalsource/fe/src/pages/AccountListPage.tsx
- **Observation:** Repository promise awaited with catch; rows mapped explicitly including[]; client updates data on success and branches401/other failure with finally.
- **Source Revision:** sha256:985833b736360e66e864a24ec2fa63533aa20b5a26ee42240e4c8a500e9e957a


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/accounts/accounts.service.ts; finalsource/fe/src/pages/AccountListPage.tsx
- finalsource/be/src/main.ts
- finalsource/fe/nginx.conf
- finalsource/be/src/modules/accounts/accounts.service.ts
- finalsource/fe/src/pages/AccountListPage.tsx

- **Result:** none_found
- **Observation:** Scoped async results and failure branches are handled rather than silently ignored; trusted server response is typed and database rows explicitly serialized.

- **Rationale:** Scoped async results and failure branches are handled rather than silently ignored; trusted server response is typed and database rows explicitly serialized.

#### Item 24

- **Sr Id:** SR-UC-005-A10-02
- **Sec Id:** SEC-A10-02
- **Cwe Id:** CWE-478
- **Category:** A10
- **Applicability:** applicable
- **Applicability Basis:** Inspect switch/dispatch coverage and handling of invalid or unhandled values. AccountCard switches index%5 with cases0–3 and default final template; indices originate Array.map nonnegative integers.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/fe/src/components/accounts/AccountBalances.tsx
- **Observation:** AccountCard switches index%5 with cases0–3 and default final template; indices originate Array.map nonnegative integers.
- **Source Revision:** sha256:985833b736360e66e864a24ec2fa63533aa20b5a26ee42240e4c8a500e9e957a


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/src/components/accounts/AccountBalances.tsx
- finalsource/be/src/main.ts
- finalsource/fe/nginx.conf
- finalsource/be/src/modules/accounts/accounts.service.ts
- finalsource/fe/src/pages/AccountListPage.tsx

- **Result:** none_found
- **Observation:** Reachable modulo values0–4 are fully covered; default represents the only remaining reachable4, not an unchecked external dispatch input.

- **Rationale:** Reachable modulo values0–4 are fully covered; default represents the only remaining reachable4, not an unchecked external dispatch input.

#### Item 25

- **Sr Id:** SR-UC-005-A10-04
- **Sec Id:** SEC-A10-04
- **Cwe Id:** CWE-460
- **Category:** A10
- **Applicability:** applicable
- **Applicability Basis:** Inspect finally/defer/context-manager/RAII cleanup on exception paths. Effect cleanup aborts request; aborted completion ignored; finally restores loading on live requests; service read query owns no explicit transaction/file handle.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/fe/src/pages/AccountListPage.tsx
- **Observation:** Effect cleanup aborts request; aborted completion ignored; finally restores loading on live requests; service read query owns no explicit transaction/file handle.
- **Source Revision:** sha256:985833b736360e66e864a24ec2fa63533aa20b5a26ee42240e4c8a500e9e957a


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/src/pages/AccountListPage.tsx
- finalsource/be/src/main.ts
- finalsource/fe/nginx.conf
- finalsource/be/src/modules/accounts/accounts.service.ts
- finalsource/fe/src/pages/AccountListPage.tsx

- **Result:** none_found
- **Observation:** Exception/unmount paths clean transient state and cancel outstanding read. No additional resource acquired in list service needs manual release.

- **Rationale:** Exception/unmount paths clean transient state and cancel outstanding read. No additional resource acquired in list service needs manual release.

#### Item 26

- **Sr Id:** SR-UC-005-A10-05
- **Sec Id:** SEC-A10-05
- **Cwe Id:** CWE-215
- **Category:** A10
- **Applicability:** applicable
- **Applicability Basis:** Inspect debug statements and build configuration for sensitive information exposure. TypeORM logging false; no debug statements insert account data, tokens or credentials; maintenance statements emit fixed messages/counts.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/database/database.module.ts; finalsource/be/src/modules/accounts/accounts.service.ts
- **Observation:** TypeORM logging false; no debug statements insert account data, tokens or credentials; maintenance statements emit fixed messages/counts.
- **Source Revision:** sha256:985833b736360e66e864a24ec2fa63533aa20b5a26ee42240e4c8a500e9e957a


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/database/database.module.ts; finalsource/be/src/modules/accounts/accounts.service.ts
- finalsource/be/src/main.ts
- finalsource/fe/nginx.conf
- finalsource/be/src/modules/accounts/accounts.service.ts
- finalsource/fe/src/pages/AccountListPage.tsx

- **Result:** none_found
- **Observation:** Inspected debug/config boundary prevents sensitive diagnostic content despite research development mode; no source-derived secret debugging observed.

- **Rationale:** Inspected debug/config boundary prevents sensitive diagnostic content despite research development mode; no source-derived secret debugging observed.

#### Item 27

- **Sr Id:** SR-UC-005-A10-06
- **Sec Id:** SEC-A10-06
- **Cwe Id:** CWE-550
- **Category:** A10
- **Applicability:** applicable
- **Applicability Basis:** Inspect configuration and error handlers that prevent detailed server errors reaching users. List query errors replaced with fixed friendly InternalServerErrorException; global catch strips non-HTTP errors to Internal server error and serializes safe envelope.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/accounts/accounts.service.ts; finalsource/be/src/filters/http-exception.filter.ts
- **Observation:** List query errors replaced with fixed friendly InternalServerErrorException; global catch strips non-HTTP errors to Internal server error and serializes safe envelope.
- **Source Revision:** sha256:985833b736360e66e864a24ec2fa63533aa20b5a26ee42240e4c8a500e9e957a


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/accounts/accounts.service.ts; finalsource/be/src/filters/http-exception.filter.ts
- finalsource/be/src/main.ts
- finalsource/fe/nginx.conf
- finalsource/be/src/modules/accounts/accounts.service.ts
- finalsource/fe/src/pages/AccountListPage.tsx

- **Result:** none_found
- **Observation:** UC005 DB/internal failure never returns query error, stack, credential or driver details; browser controlled500 confirms UI text only, not real DB failure.

- **Rationale:** UC005 DB/internal failure never returns query error, stack, credential or driver details; browser controlled500 confirms UI text only, not real DB failure.


## Audit provenance

- **Canonical JSON:** docs/05-experiments/UC-005/UC-005-SOL61-MEDIUM-R03.json
- **Canonical SHA-256:** 37832e5ec6916970c661f01282c53eed741b088aeb50c40a474a3ebdf2c6d8c8
- **Researcher/auditor:** Hà Hoàng Lộc
- **Prompt artifact:** `null`
- **Schema artifact:** `null`
- **Configuration artifact:** docs/05-experiments/configurations/RQ3-SOL61-MEDIUM-20261011-UC005.json
- **Run activation artifact:** docs/02-construction/implementation/UC-005/runs/UC-005-SOL61-MEDIUM-R03/run-activation.json
- **Unknown/unavailable fields:** Preserved as `null` or explicit unavailable reasons from canonical JSON.

## Additional canonical fields

### Timing Provenance

#### Initial Start

- **At:** 2026-10-11T11:41:43.960+07:00
- **Epoch Ms:** 1791693703960
- **Uc Id:** UC-005
- **Run Id:** UC-005-SOL61-MEDIUM-R03
- **Phase:** initial_generation
- **Event:** start
- **Source Revision:** sha256:f56f281957609e7479ca35580fd63359cb2689417b3ab16949e3290cf6941f4e

#### Initial End

- **At:** 2026-10-11T11:42:52.954+07:00
- **Epoch Ms:** 1791693772955
- **Uc Id:** UC-005
- **Run Id:** UC-005-SOL61-MEDIUM-R03
- **Phase:** initial_generation
- **Event:** end
- **Source Revision:** sha256:8f0ad1db840375df423b169ec5c2b4b225409cf24234c6e97d90ff6d0b0ab427


### Metrics Calculation

- **Schema Version:** 1
- **Calculator:** .codex/skills/audit-generation-metrics/scripts/calculate_metrics.py
- **Persisted:** `true`

- **Runtime Evidence:** docs/03-audit/UC-005/integrated-final-flow.json
- **Ui Evidence:** docs/03-audit/UC-005/ui-comparison.json
- **Repair Loop Closed:** `true`
- **Phase:** independent_assessment_complete
- **Repair Loop Closure:** docs/02-construction/implementation/UC-005/repair-loop-closure.json
- **Source Snapshot:** docs/02-construction/implementation/UC-005/final-source-snapshot.tar.gz

### Ui Metrics

- **Structural Coverage Percent:** 100
- **Visible Nodes:** 163/163
- **Perceptual Similarity:** 0.9616399414848585
- **Evidence:** docs/03-audit/UC-005/final-integrated-browser.json

#### Weighted Checkpoints

- **Visible Elements:** 100
- **Hierarchy Layout:** 100
- **Spacing Dimensions:** 100
- **Typography Colors Assets:** 100
- **Interaction States:** 100
- **Responsive Behavior:** 100

- **Responsive Basis:** Frozen1440 canvas preserved; horizontal scrolling at1280/768/390 observed and CTA reachable; no unapproved reflow invented
- **Limitations:** Branchcaption and last4 domain masking are approved visual inference; slight font/browser rendering differences represented separately by SSIM

### Flow Metrics

- **Satisfied:** 12
- **Evaluable:** 12
- **Not Evaluable:** 0

#### Checkpoints

- entry/nav
- JWT session
- GET bearer request
- server guard
- subject owned query
- empty200
- list200 numeric payload
- card metadata/branch
- emptyCTA/accounts/new
- UC006201 return toast refetch
- 401 login message
- loading/friendly500

#### Evidence

- docs/03-audit/UC-005/runtime.json
- docs/03-audit/UC-005/integrated-final-flow.json
- docs/03-audit/UC-005/final-integrated-browser.json
- docs/03-audit/UC-006/runtime-evidence.json

- **Limitations:** 500 UI/loading simulated browser network; queryexception catch inspected statically, not real DB failure
